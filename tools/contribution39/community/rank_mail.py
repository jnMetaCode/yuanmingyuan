"""Optional, single-process mailbox verification for score grouping only."""
from email.message import EmailMessage
import hmac,json,re,secrets,smtplib,ssl,threading,time
from workflow import Invalid,check,field,one

ACTIONS=('rankStatus','rankSend','rankConfirm','rankUnlink')

class RankMail:
    def __init__(self,key,send,clock=time.monotonic):
        if len(key)!=32:raise ValueError('需要独立的榜单密钥')
        self.key,self.send,self.clock=key,send,clock
        self.guard=threading.Lock()
        self.pending={}
        self.recent=[]

    def request(self,me,email):
        local,sep,domain=email.partition('@')
        check(sep and len(local)<=64 and re.fullmatch(r"[a-zA-Z0-9_+%-]+(?:\.[a-zA-Z0-9_+%-]+)*",local)
              and re.fullmatch(r'(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}',domain),
              '请检查邮箱地址')
        # Preserve local-part case and aliases. Never infer an identity from a contact field.
        address=local+'@'+domain.lower()
        group=hmac.digest(self.key,address.encode('ascii'),'sha256')
        code=f'{secrets.randbelow(1000000):06d}'
        challenge=secrets.token_hex(16)
        with self.guard:
            now=self.clock()
            self.recent=[row for row in self.recent if now-row[0]<3600]
            self.pending={k:v for k,v in self.pending.items() if v['expiry']>now}
            check(not any(a==me and now-t<60 for t,a,_ in self.recent),'请等待 60 秒再获取验证码',429)
            check(len(self.recent)<120 and sum(a==me or g==group for _,a,g in self.recent)<6,
                  '验证码请求较多，请稍后再试',429)
            self.recent.append((now,me,group))
            self.pending.pop(me,None)
        try:self.send(address,code)
        except Exception:raise Invalid(503,'暂时无法发送验证码，贡献仍按原方式计算。') from None
        with self.guard:
            self.pending[me]=dict(challenge=challenge,group=group,expiry=self.clock()+300,
                                  proof=hmac.digest(self.key,(challenge+code).encode(),'sha256'),tries=5)
        return dict(challenge=challenge)

    def consume(self,me,challenge,code):
        with self.guard:
            item=self.pending.get(me)
            check(item and challenge==item['challenge'] and item['expiry']>self.clock(),
                  '验证码已失效，请重新获取')
            item['tries']-=1
            if not item['tries']:self.pending.pop(me)
            correct=hmac.compare_digest(item['proof'],hmac.digest(self.key,(challenge+code).encode(),'sha256'))
            check(correct,'验证码不正确' if item['tries'] else '验证码已失效，请重新获取')
            self.pending.pop(me,None)
            return item['group']

def handle(c,me,role,data,mail):
    check(role=='author','请先退出管理身份',403)
    op=data['action']
    linked=one(c,'SELECT author FROM rank_links WHERE author=%s',(me,)) is not None
    if op=='rankStatus':return dict(linked=linked,available=mail is not None)
    if op=='rankUnlink':
        check(data.get('confirmed') is True,'请确认解除本机绑定')
        c.execute('DELETE FROM rank_links WHERE author=%s',(me,))
        if mail:
            with mail.guard:mail.pending.pop(me,None)
        return dict(linked=False,available=mail is not None)
    check(mail is not None,'当前未开通邮箱验证',503)
    check(not linked,'当前浏览器已经绑定，请先解除原绑定',409)
    if op=='rankSend':return mail.request(me,field(data,'email',254,3))
    check(op=='rankConfirm' and data.get('confirmed') is True,'请确认合并已授权的贡献')
    code=field(data,'code',6,6)
    check(re.fullmatch('[0-9]{6}',code),'请输入六位验证码')
    group=mail.consume(me,field(data,'challenge',32,32),code)
    c.execute('INSERT INTO rank_links(author,mailbox_key) VALUES (%s,%s)',(me,group))
    return dict(linked=True)

def configured(path):
    """Explicit opt-in only. No default provider or environment credential discovery."""
    if path.stat().st_mode & 0o077:raise ValueError('邮箱配置文件只能由本人读写')
    cfg=json.loads(path.read_text())
    def deliver(address,code):
        msg=EmailMessage()
        msg['Subject']='重返圆明园 · 合并贡献验证码'
        msg['From']=cfg['from']
        msg['To']=address
        msg.set_content('本次验证码为 '+code+'，5 分钟内有效。仅用于合并贡献榜计数。请勿转发。如非本人操作，请忽略。')
        with smtplib.SMTP_SSL(cfg['host'],int(cfg.get('port',465)),context=ssl.create_default_context(),timeout=8) as client:
            client.login(cfg['username'],cfg['password'])
            client.send_message(msg)
    return RankMail(bytes.fromhex(cfg['key']),deliver)
