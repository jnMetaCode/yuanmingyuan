"""No listeners or driver. Use the local MySQL handler with an in-memory SQLite dialect adapter."""
import re, sqlite3
from pathlib import Path
from handoff_test import Cursor,reject
from server import act
from workflow import public

def open_db():
    db=sqlite3.connect(':memory:')
    db.row_factory=lambda cur,row:dict(zip([d[0] for d in cur.description],row))
    db.execute('PRAGMA foreign_keys=ON')
    return db

def fixture():
    db=open_db()
    c=db.cursor(factory=Cursor)
    c.executescript("""
    CREATE TABLE visitors(sid BLOB PRIMARY KEY,created);
    CREATE TABLE tasks(code TEXT PRIMARY KEY,scene,title,paused);
    CREATE TABLE contribution_events(seq INTEGER PRIMARY KEY,record_digest,actor,event_type,occurred);
    CREATE TABLE catalog(id PRIMARY KEY,code,excerpt,reviewed,pictured);
    INSERT INTO tasks VALUES ('HY36','模拟景点','模拟石盆',0),('HY-F1','模拟景点','暂停',1);
    """)
    ddl=Path(__file__).with_name('leads.sql').read_text()
    ddl=re.sub(r',\s*INDEX\(author,created\), INDEX\(created\)','',ddl)
    c.executescript(ddl.replace(' ENGINE=InnoDB','').replace(' CHARACTER SET ascii','').replace(' COLLATE ascii_bin',''))
    return db

def test():
    db=fixture()
    c=db.cursor(factory=Cursor)
    a,b,r,e=[bytes([k])*32 for k in range(4)]
    c.executemany('INSERT INTO visitors(sid) VALUES (?)',[(x,) for x in (a,b,r,e)])
    new=dict(action='leadNew',topic='桥名待核',body='请核对演练中的桥名。',ok=True,nonce='0'*32)
    for patch in [dict(ok=False),dict(body=''),dict(topic='馬 首'),dict(place='HY-F2'),dict(share=True),
                  dict(data='image'),dict(task='HY36'),dict(place='a\nb'),dict(body='a'*1501),dict(topic='\ud800')]:
        reject(400,act,c,a,'author',dict(new,**patch))
    reject(403,act,c,r,'reviewer',new)
    saved=act(c,a,'author',new)
    assert act(c,a,'author',new)==dict(saved,repeated=True)
    reject(409,act,c,a,'author',dict(new,body='不同文字'))
    uid=saved['id']
    query=dict(action='leadList')
    assert not act(c,b,'author',query)['rows']
    reject(403,act,c,e,'editor',query)
    review=dict(action='leadReview',id=uid,revision=0,verdict='需补证',remark='请列出图号')
    reply=dict(action='leadReply',id=uid,revision=1,remark='模拟图册第九页')
    reject(403,act,c,a,'reviewer',review)
    reject(403,act,c,a,'author',review)
    reject(404,act,c,b,'author',review)
    reject(409,act,c,a,'author',dict(reply,revision=0))
    reject(400,act,c,r,'reviewer',dict(review,related='HY36'))
    act(c,r,'reviewer',review)
    reject(409,act,c,r,'reviewer',review)
    reject(404,act,c,b,'author',reply)
    reject(403,act,c,r,'reviewer',reply)
    assert act(c,a,'author',dict(query,state='需补证'))['total']==1
    act(c,a,'author',reply)
    reject(409,act,c,a,'author',reply)
    link=dict(review,revision=2,verdict='已关联',remark='只关联，不收录')
    for code in ['','HY-F1','INVALID']:
        reject(400,act,c,r,'reviewer',dict(link,related=code))
    act(c,r,'reviewer',dict(link,related='HY36'))
    reject(409,act,c,r,'reviewer',dict(link,revision=3))
    check=act(c,a,'author',query)
    record=check['rows'][0]
    assert record['topic']==new['topic'] and record['body']==new['body']
    assert [x['status'] for x in record['steps']]==['需补证','待核对','已关联']
    assert record['steps'][-1]['related']=='HY36' and 'author' not in record and 'actor' not in str(record)
    assert not public(c,None,{})['items'] and len(public(c,None,{})['tasks'])==2
    print('PASS private text, idempotency, scoped listing, reviewer separation, evidence, history, paused targets')
    db.commit()
    recovered=open_db()
    db.backup(recovered)
    db.close()
    c=recovered.cursor(factory=Cursor)
    assert act(c,a,'author',query)==check
    withdraw=dict(action='leadWithdraw',id=uid)
    reject(404,act,c,b,'author',withdraw)
    reject(403,act,c,r,'reviewer',withdraw)
    act(c,a,'author',withdraw)
    reject(409,act,c,a,'author',new)
    assert not act(c,r,'reviewer',query)['rows']
    assert not c.execute('SELECT * FROM lead_steps').fetchall()
    for i in range(1,30):
        saved=act(c,a,'author',dict(new,nonce=f'{i:032x}'))
        if i<3:act(c,r,'reviewer',dict(review,id=saved['id'],verdict=['','待建题','暂不收录'][i]))
    reject(429,act,c,a,'author',dict(new,nonce='f'*32))
    assert act(c,r,'reviewer',dict(query,state='待建题'))['total']==1
    assert act(c,r,'reviewer',dict(query,state='暂不收录'))['total']==1
    page=act(c,r,'reviewer',dict(query,state='待核对',page=2))
    assert page['total']==27 and len(page['rows'])==3
    recovered.close()
    print('PASS SQLite backup/restore, author withdrawal and stale retry, cascade, quota, filter and paging')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Assertions required')
    test()
