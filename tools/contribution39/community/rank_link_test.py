"""No sockets, accounts or real mail. Exercise the local request handler and a fake SMTP transport."""
import json,secrets,sqlite3,sys,tempfile
from pathlib import Path
from contextlib import closing
from types import SimpleNamespace
from unittest.mock import patch
from intake_drill import initialize,driver_connection,send
from server import Budget
from rank_mail import RankMail,configured

def run(tmp):
    path=tmp/'test.sqlite'
    with closing(sqlite3.connect(path)) as db:
        initialize(db)
        db.execute("INSERT INTO tasks VALUES ('B-01','演练','第二个任务',0)")
        db.commit()
    app=SimpleNamespace(host='demo.invalid',db={'path':path},key=b'review',editor=b'edit',
                        budget=Budget(),cookie='simulation')
    driver=SimpleNamespace(connect=driver_connection,cursors=SimpleNamespace(DictCursor=dict),
                           IntegrityError=sqlite3.IntegrityError,MySQLError=sqlite3.Error)
    def post(me,op,expect=200,role='',**fields):
        return send(app,me,role,data=dict(action=op,**fields),expect=expect)[1]
    def board():return send(app,path='/honors')[1]['rows']
    addr='one@example.invalid'
    with patch.dict(sys.modules,pymysql=driver):
        a,b,staff,other=[send(app,data=dict(action='rankStatus'))[2] for _ in range(4)]
        assert not post(a,'rankStatus')['available']
        post(a,'rankSend',503,email=addr)
        clock=[100.]
        delivered=[]
        app.rank_mail=RankMail(secrets.token_bytes(32),lambda to,code:delivered.append((to,code)),lambda:clock[0])
        def request(who,address=addr):
            result=post(who,'rankSend',email=address)
            assert set(result)=={'challenge'} and delivered[-1][0]==address
            return dict(challenge=result['challenge'],code=delivered[-1][1],confirmed=True)
        post(a,'rankSend',403,role='review',email=addr)
        post(a,'rankSend',403,role='edit',email=addr)
        for invalid in ['','123','a@x','a@example.invalid\nBcc: b@example.invalid','a@b..invalid']:
            post(a,'rankSend',400,email=invalid)
        assert not delivered
        expired=request(a)
        post(a,'rankSend',429,email=addr)
        post(b,'rankConfirm',400,**expired)
        clock[0]+=301
        post(a,'rankConfirm',400,**expired)
        broken=request(a)
        bad=dict(broken,code=f"{(int(broken['code'])+1)%1000000:06d}")
        for _ in range(5):post(a,'rankConfirm',400,**bad)
        post(a,'rankConfirm',400,**broken)
        clock[0]+=61
        replaced=request(a)
        clock[0]+=61
        first=request(a)
        post(a,'rankConfirm',400,**replaced)
        post(a,'rankConfirm',400,**dict(first,confirmed=False))
        assert not post(a,'rankStatus')['linked']
        print('PASS disabled by default, validation, roles, rate limit, expiry, retry limit, replacement, consent and browser isolation')
        refs=[]
        for who,task in [(a,'A-01'),(b,'A-01'),(b,'B-01'),(other,'A-01')]:
            ref=post(who,'submit',ok=True,body='模拟合并后的贡献排名',task=task,
                     joinRank=True,nickname='听雨',contact='same@example.invalid')
            refs.append(ref)
            post(staff,'review',role='review',id=ref['id'],verdict='可作参考',
                 scope='模拟检查',feedback='模拟核实',checked=True,rankChecked=True)
        assert [r['points'] for r in board()]==[2,1,1]
        assert post(a,'rankConfirm',**first)==dict(linked=True)
        post(a,'rankConfirm',409,**first)
        other_code=request(other,'different@example.invalid')
        post(other,'rankConfirm',**other_code)
        second=request(b)
        post(b,'rankConfirm',**second)
        assert board()==[dict(nickname='听雨',points=2),dict(nickname='听雨',points=1)]
        assert len(post(a,'list')['rows'])==1
        assert len(post(b,'list')['rows'])==2
        post(b,'withdraw',404,id=refs[0]['id'])
        post(b,'forgetInfo',404,id=refs[0]['id'])
        for result in (post(a,'list'),post(staff,'list',role='review'),post(a,'rankStatus'),
                       post('','progress',receipt=refs[0]['receipt']),board(),send(app,path='/catalog')[1]):
            assert addr not in str(result) and 'mailbox_key' not in str(result)
        with closing(sqlite3.connect(path)) as db:
            assert db.execute('SELECT COUNT(*), COUNT(DISTINCT mailbox_key) FROM rank_links').fetchone()==(3,2)
            assert all(len(v)==32 for v, in db.execute('SELECT mailbox_key FROM rank_links'))
        post(a,'rankUnlink',400)
        post(a,'rankUnlink',confirmed=True)
        assert [r['points'] for r in board()]==[2,1,1]
        post(a,'rankConfirm',400,**first)
        assert not post(a,'rankStatus')['linked']
        post(b,'leaveRank',id=refs[2]['id'])
        assert [r['points'] for r in board()]==[1,1,1]
        print('PASS verified grouping only, duplicate task counted once, unrelated mailbox separate, no cross-access, unlink and replay rejection')
        def unavailable(address,code):raise OSError('fake transport')
        app.rank_mail=RankMail(secrets.token_bytes(32),unavailable)
        failure=post(a,'rankSend',503,email=addr)
        assert 'fake transport' not in str(failure) and not app.rank_mail.pending
        assert not post(a,'rankStatus')['linked']
    config=tmp/'simulation.json'
    config.write_text(json.dumps(dict(host='mail.example.invalid',username='sample',password='mock',
                                      key=secrets.token_hex(32),**{'from':'noreply@example.invalid'})))
    config.chmod(0o600)
    with patch('rank_mail.smtplib.SMTP_SSL') as transport:
        configured(config).request(b'S'*32,addr)
        client=transport.return_value.__enter__.return_value
        message=client.send_message.call_args.args[0]
        assert message['To']==addr and '5 分钟' in message.get_content()
        assert transport.call_args.kwargs['context'].check_hostname
    print('PASS transport failure leaves no valid challenge, SMTP adapter with mocked transport only')

if __name__=='__main__':
    if not __debug__:raise RuntimeError()
    with tempfile.TemporaryDirectory() as temp:run(Path(temp))
