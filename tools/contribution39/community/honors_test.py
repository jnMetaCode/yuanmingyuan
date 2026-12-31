"""Fictional records only. In-memory requests to the real handlers with a SQLite adapter."""
import sqlite3,sys,tempfile
from pathlib import Path
from types import SimpleNamespace
from contextlib import closing
from unittest.mock import patch
from intake_drill import initialize,driver_connection,send
from server import Budget

def run(path):
    with closing(sqlite3.connect(path)) as db:
        initialize(db)
        db.execute("INSERT INTO tasks VALUES ('B-01','演练','模拟台阶',0)")
        db.commit()
    app=SimpleNamespace(host='demo.invalid',db=dict(path=path),key=b'review',editor=b'edit',budget=Budget(),cookie='simulation')
    driver=SimpleNamespace(connect=driver_connection,cursors=SimpleNamespace(DictCursor=dict),
                           IntegrityError=sqlite3.IntegrityError,MySQLError=sqlite3.Error)
    def post(who,op,role='',expect=200,**fields):
        return send(app,who,role,data=dict(action=op,**fields),expect=expect)[1]
    def board():return send(app,path='/honors')[1]['rows']
    with patch.dict(sys.modules,pymysql=driver):
        writer,other,staff,editor=[send(app,data=dict(action='session'))[2] for _ in range(4)]
        def submit(who=writer,task='A-01',expect=200,**fields):
            return post(who,'submit',task=task,body='仅为模拟资料接收测试',ok=True,expect=expect,**fields)
        def review(s,grant=False,expect=200,verdict='可作参考'):
            return post(staff,'review','review',id=s['id'],feedback='模拟反馈',scope='模拟核对范围',
                        verdict=verdict,checked=True,rankChecked=grant,expect=expect)
        card=dict(privateName='私下称呼',contact='writer@example.invalid')
        opt=dict(joinRank=True,nickname='听雨')
        for invalid in [dict(contact='123'),dict(contact='bad@'),dict(contact='a@example.invalid\nb'),dict(privateName='x'*41),
                        dict(joinRank=True),dict(joinRank=1,nickname='测试'),dict(nickname='匿名'),dict(joinRank=True,nickname='12345678901')]:
            submit(expect=400,**invalid)
        anonymous=submit()
        review(anonymous,True,409)
        review(anonymous)
        private=submit(**card)
        review(private)
        assert not board()
        named=submit(**card,**opt)
        assert not board()
        review(named,True,400,'需补证')
        review(named,True)
        rows=post(staff,'list','review')['rows']
        assert any(r['private_name']==card['privateName'] and r['contact']==card['contact'] for r in rows)
        assert not post(other,'list')['rows']
        for response in [post(editor,'list','edit'),post('','progress',receipt=named['receipt']),send(app,path='/catalog')[1],board()]:
            assert all(x not in str(response) for x in [*card.values(),'private_name','contact','author'])
        assert board()==[dict(nickname='听雨',points=1)]
        print('PASS optional details, invalid input refused, reviewer only with owner, no public, editor or receipt contact')
        duplicate=submit(**opt);review(duplicate,True)
        same=submit(other,contact='+86 130 0000 0000',**opt);review(same,True)
        assert board()==[dict(nickname='听雨',points=1)]*2
        second=submit(task='B-01',**opt);review(second,True)
        assert [r['points'] for r in board()]==[2,1]
        post(other,'forgetInfo',id=named['id'],expect=404)
        post(other,'leaveRank',id=named['id'],expect=404)
        post(staff,'forgetInfo','review',id=named['id'],expect=403)
        post(editor,'leaveRank','edit',id=named['id'],expect=404)
        post(writer,'leaveRank',id=second['id'])
        assert [r['points'] for r in board()]==[1,1]
        post(writer,'forgetInfo',id=named['id'])
        assert post(writer,'progress',receipt=named['receipt'])['status']=='可作参考'
        post(staff,'leaveRank','review',id=duplicate['id'])
        assert len(board())==1
        post(other,'withdraw',id=same['id'])
        assert not board()
        with closing(sqlite3.connect(path)) as db:
            assert not db.execute('SELECT id FROM submitter_info WHERE id IN (?,?)',(named['id'],same['id'])).fetchall()
        print('PASS opt-in and independent approval, task deduplication, namesakes separate, leave, delete contact, moderation, cascade')

if __name__=='__main__':
    if not __debug__:raise RuntimeError()
    with tempfile.TemporaryDirectory() as folder:run(Path(folder)/'synthetic.db')
