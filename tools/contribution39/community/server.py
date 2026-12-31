"""Loopback MySQL community preview. No network database or third-party storage."""
import argparse, base64, hashlib, json, re, secrets, threading, time
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit,parse_qsl
from workflow import Invalid,check,field,one,events,public,records,decide,submitter,honors
import subprocess,sys
from collections import deque
import leads,rank_mail


HERE=Path(__file__).resolve().parent
LIMIT=12*1024*1024
SLOTS=threading.BoundedSemaphore(12)
LARGE_REQUESTS=threading.BoundedSemaphore(2)
COOKIE='ymy39_community_'
class Budget:
    def __init__(self):
        self.timestamps={}
        self.guard=threading.Lock()

    def take(self,key,count,seconds,consume=True):
        now=time.monotonic()
        with self.guard:
            q=self.timestamps.setdefault(key,deque())
            while q and now-q[0]>=seconds:q.popleft()
            check(len(q)<count,'操作过于频繁，请稍后再试',429)
            if consume:q.append(now)

MAX_METADATA=24000
PARSERS=threading.BoundedSemaphore(2)

def read_payload(stream,size,binary):
    def take(n):
        block=stream.read(n)
        check(len(block)==n,'上传中断，请重新选择文件')
        return block
    check(0<size<=(LIMIT+4 if binary else 4*LIMIT//3)+MAX_METADATA,'请求大小超限',413)
    if not binary:
        return json.loads(take(size))
    check(size>4,'缺少文件信息')
    length=int.from_bytes(take(4),'big')
    count=size-length-4
    check(0<length<=MAX_METADATA and 16<=count<=LIMIT,'附件长度无效',413)
    fields=json.loads(take(length).decode('utf-8'))
    check(isinstance(fields,dict) and fields.get('action')=='submit' and 'data' not in fields,'不支持此文件请求')
    raw=take(count)
    check(fields.pop('fileHash',None)==hashlib.sha256(raw).hexdigest(),'附件校验失败，请重新选择')
    fields['data']=raw
    return fields

def parse_attachment(raw,ext):
    script=HERE/('pdfcheck.py' if ext=='pdf' else 'imagecheck.py')
    cmd=[sys.executable,'-I','-B',str(script),ext]
    if sys.platform=='darwin':
        # Pass trusted local parser source only. Untrusted bytes stay on stdin.
        profile="""(version 1)
(allow default)
(deny network* file-write* process-fork)
(deny file-read-data (subpath "/Users") (subpath "/Volumes"))"""
        cmd=['/usr/bin/sandbox-exec','-p',profile,sys.executable,'-I','-B','-c',script.read_text(),ext]
    check(PARSERS.acquire(blocking=False),'正在核验其他材料，请稍后重试',429)
    try:
        result=subprocess.run(cmd,input=raw,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,
                              cwd='/',env={'LANG':'en_US.UTF-8','PATH':'/usr/bin:/bin'},timeout=7,check=False)
    except (subprocess.TimeoutExpired,OSError):
        raise Invalid(503,'附件检查暂时不可用，请稍后再试')
    finally:
        PARSERS.release()
    check(result.returncode in (0,1),'附件检查异常，请稍后再试',503)
    if ext=='pdf':
        check(result.returncode==0,'请提供 200 页以内、无加密、无表单、无脚本和附件的有效 PDF')
        return None
    jpg=result.stdout
    check(result.returncode==0 and jpg.startswith(b'\xff\xd8') and jpg.endswith(b'\xff\xd9') and len(jpg)<=1048576,
          '请使用完整的 JPG 或 PNG 静态图片，最多 2000 万像素')
    return jpg

def decode(data):
    ext={'image/jpeg':'jpg','image/png':'png','application/pdf':'pdf'}.get(field(data,'mime',64,1))
    check(ext,'只接收 JPG、PNG、PDF')
    raw=data.get('data')
    if not isinstance(raw,bytes):
        try:raw=base64.b64decode(field(data,'data',4*LIMIT//3,20),validate=True)
        except ValueError:raise Invalid(400,'文件无法解码')
    check(16<=len(raw)<=LIMIT,'单件上限 12 MiB')
    return ext,raw,parse_attachment(raw,ext)

def receipt_id(receipt):
    # Database ids are public. Never accept one as a lookup credential.
    check(re.fullmatch('[0-9a-f]{32}',receipt),'请检查回执码')
    return hashlib.sha256(b'ymy-receipt-v1/'+receipt.encode('ascii')).hexdigest()[:32]

def progress(c,data):
    code=re.sub(r'[-\s]','',field(data,'receipt',64,1)).lower()
    row=one(c,"""SELECT s.task,s.created,COALESCE(r.verdict,'待核对') AS status,r.reviewed,
             COALESCE(r.listed,0) AS listed,
             (SELECT verdict FROM model_decisions WHERE id=s.id ORDER BY seq DESC LIMIT 1) AS decision
             FROM submissions s LEFT JOIN reviews r ON s.id=r.id WHERE s.id=%s""",(receipt_id(code),))
    check(row,'查不到这份记录，请核对回执码或确认是否已撤回。',404)
    return row

def act(c,me,role,data):
    admin=role=="reviewer"
    op=field(data,'action',16,1)
    now=int(time.time()*1000)
    check(data['action']==op,'操作名格式错误')
    if op in leads.ACTIONS:return leads.handle(c,me,role,data,op,now)
    if op=='session': return dict(ready=True)
    if op=='list':return records(c,me,role,data)
    if op=='submit':
        check(role=='author','请退出管理身份后投稿',403)
        receipt=field(data,'receipt',32,32) if 'receipt' in data else secrets.token_hex(16)
        uid=receipt_id(receipt)
        # Serialize retries after a lost HTTP response, even if cookies were disabled.
        check(one(c,'SELECT GET_LOCK(%s,3) AS acquired',('receipt-'+uid,))['acquired']==1,'请稍后再提交',429)
        if one(c,'SELECT id FROM submissions WHERE id=%s',(uid,)):
            return dict(id=uid,receipt=receipt,repeated=True)
        check(not one(c,"SELECT 1 FROM contribution_events WHERE record_digest=%s AND event_type='撤回'",
                      (hashlib.sha256(uid.encode('ascii')).digest(),)),'材料已撤回，请重新填写',409)
        n=one(c,"SELECT COUNT(*) n FROM contribution_events WHERE actor=%s AND event_type='投稿' AND occurred>%s",
              (me,now-86400000))['n']
        check(n<30,'24 小时内最多 30 份，撤回也计入',429)
        task=field(data,'task',32,1)
        check(one(c,'SELECT code FROM tasks WHERE code=%s AND paused=0 FOR SHARE',(task,)),'该任务不存在或已暂停')
        check(data.get('ok') is True,'请确认资料授权')
        info=submitter(data)
        body=field(data,'body',700,8)
        source=field(data,'source',350,4 if 'data' in data else 0)
        summary=field(data,'excerpt',200,8) if data.get('share') is True else ''
        picture=data.get('picture') is True
        file=decode(data) if 'data' in data else None
        check(not picture or (summary and file and file[2]),'请确认图片公开许可与摘要')
        parent=field(data,'parent',32) or None
        if parent:
            check(file and one(c,"""SELECT s.id FROM submissions s JOIN reviews r ON s.id=r.id
              WHERE s.id=%s AND s.author=%s AND s.task=%s AND r.verdict='需补证' FOR UPDATE""",(parent,me,task)),
              '请关联本人的同任务待补证材料并附文件')
        check(one(c,'SELECT count(*) n FROM submissions WHERE author=%s AND created>%s FOR UPDATE',(me,now-86400000))['n']<30,
              '每天最多 30 份',429)
        c.execute("INSERT INTO submissions VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                  (uid,me,task,parent,body,source,summary,picture,now))
        if any(info):
            c.execute('INSERT INTO submitter_info(id,private_name,contact,nickname) VALUES (%s,%s,%s,%s)',(uid,*info))
        if file:
            ext,raw,preview=file
            c.execute("INSERT INTO attachments VALUES (%s,%s,%s,%s,%s,%s)",
                      (uid,ext,len(raw),hashlib.sha256(raw).digest(),raw,preview))
        events(c,me,uid,"投稿")
        return dict(id=uid,receipt=receipt)
    uid=field(data,'id',32,32)
    check(re.fullmatch('[a-f0-9]{32}',uid),'编号无效')
    r=one(c,'SELECT author,excerpt FROM submissions WHERE id=%s FOR UPDATE',(uid,))
    if op=='decide':
        check(role=='editor' and r and me!=r['author'],'仅独立建模人员可登记',403)
        return decide(c,me,uid,data,now)
    check(role!='editor' and r and (admin or me==r['author']),'记录不可用',404)
    if op in ('file','preview'):
        a=one(c,'SELECT ext,'+('original' if op=='file' else 'preview')+' AS content FROM attachments WHERE id=%s',(uid,))
        check(a and a['content'],'没有可用附件',404)
        return a['content'],uid+'.'+a['ext'] if op=='file' else None
    if op=='withdraw':
        check(me==r['author'],'仅投稿人可撤回',403)
        events(c,me,uid,'撤回')
        c.execute('DELETE FROM submissions WHERE id=%s',(uid,))
    elif op=='forgetInfo':
        check(me==r['author'],'仅本人可删除提交人信息',403)
        c.execute('DELETE FROM submitter_info WHERE id=%s',(uid,))
    elif op=='leaveRank':
        c.execute("UPDATE submitter_info SET nickname='',rank_visible=0 WHERE id=%s",(uid,))
    elif op=='unlist':
        c.execute('UPDATE reviews SET listed=0 WHERE id=%s AND listed=1',(uid,))
        check(c.rowcount,'已经取消公开',409)
        events(c,me,uid,'下架')
    elif op=='review':
        check(admin and me!=r['author'],'需要另一位审核者',403)
        status=field(data,'verdict',8,1)
        check(status in ('需补证','不采纳','可作参考'),'结论无效')
        approved=status=='可作参考'
        check(not approved or data.get('checked') is True,'请先核对来源')
        listed=data.get('listed') is True
        check(not listed or (approved and r['excerpt']),'未授权或未通过核对，不能公开')
        feedback=field(data,'feedback',400,4)
        scope=field(data,'scope',120,4) if approved else ''
        c.execute('INSERT INTO reviews VALUES (%s,%s,%s,%s,%s,%s,%s)',(uid,me,status,feedback,scope,listed,now))
        if data.get('rankChecked') is True:
            check(approved,'仅通过核对的材料可计入贡献榜')
            c.execute("UPDATE submitter_info SET rank_visible=1 WHERE id=%s AND nickname<>''",(uid,))
            check(c.rowcount,'没有有效的上榜授权',409)
        events(c,me,uid,status)
        if listed:events(c,me,uid,'公开')
    else: raise Invalid(400,'操作无效')
    return dict(id=uid)

def mount_https(server,origin):
    """Only an explicitly configured HTTPS virtual host can use the proxy mount."""
    parsed=urlsplit(origin)
    if (not parsed.hostname or origin!='https://'+parsed.netloc or
        not re.fullmatch(r'[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::[1-9][0-9]{0,4})?',parsed.netloc)
        or '..' in parsed.hostname or parsed.port==443):
        raise ValueError('请指定不带路径的 HTTPS 来源，默认端口请省略')
    server.host=parsed.netloc
    server.public_origin=origin
    server.cookie='__Secure-'+COOKIE+'web'

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass

    def reply(self,code,obj,kind='application/json; charset=utf-8',download=None):
        if not isinstance(obj,bytes): obj=json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(code)
        for k,v in [('Content-Type',kind),('Content-Length',str(len(obj))),('Cache-Control','no-store'),
                    ('X-Content-Type-Options','nosniff'),('Referrer-Policy','no-referrer'),
                    ('Cross-Origin-Resource-Policy','same-origin'),
                    ('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'")]:
            self.send_header(k,v)
        if download:self.send_header('Content-Disposition','attachment; filename="'+download+'"')
        if getattr(self,'sid',None):
            suffix='; Secure; Path=/community/api' if getattr(self.server,'public_origin',None) else '; Path=/api'
            self.send_header('Set-Cookie',self.server.cookie+'='+self.sid+'; HttpOnly; SameSite=Strict'+suffix+'; Max-Age=31536000')
        self.end_headers()
        self.wfile.write(obj)

    def do_GET(self): self.handle_request(False)
    def do_POST(self): self.handle_request(True)

    def handle_request(self,post):
        import pymysql
        acquired=False
        try:
            check(self.headers.get_all('Host')==[self.server.host],'地址不符',403)
            path=urlsplit(self.path).path
            if not post and re.fullmatch(r'/studies/(side|approach)-(before|after)\.jpg',path):
                study=HERE/path.lstrip('/')
                check(study.is_file(),'暂无对照',404)
                return self.reply(200,study.read_bytes(),'image/jpeg')
            if not post and path in ('/','/app.js','/handoff.js','/leads.js','/rank_link.js','/style.css'):
                name,kind={'/rank_link.js':('rank_link.js','text/javascript'),'/leads.js':('leads.js','text/javascript'),'/handoff.js':('handoff.js','text/javascript'),'/':('index.html','text/html'),'/app.js':('app.js','text/javascript'),
                           '/style.css':('style.css','text/css')}[path]
                return self.reply(200,(HERE/name).read_bytes(),kind+'; charset=utf-8')
            if post:
                binary=self.headers.get_content_type()=='application/octet-stream'
                origin=getattr(self.server,'public_origin','http://'+self.server.host)
                check(path=='/api' and self.headers.get_all('Origin')==[origin] and
                      self.headers.get('X-YMY')=='community' and (binary or self.headers.get_content_type()=='application/json'),
                      '请从共研页面操作',403)
                check(not self.headers.get_all('Transfer-Encoding') and len(self.headers.get_all('Content-Length',[]))==1,'需要明确上传长度')
                n=int(self.headers.get('Content-Length','0'))
                if n>100000:
                    self.server.budget.take('large',20,60)
                    acquired=LARGE_REQUESTS.acquire(blocking=False)
                    check(acquired,'已有大文件正在处理，请稍后重试',429)
                self.connection.settimeout(20)
                data=read_payload(self.rfile,n,binary)
                check(isinstance(data,dict),'数据格式错误')
                token=self.headers.get('X-Reviewer','')
                role='author'
                if token:
                    self.server.budget.take("failed",8,60,consume=False)
                    if secrets.compare_digest(token.encode(),self.server.key):role='reviewer'
                    elif secrets.compare_digest(token.encode(),self.server.editor):role='editor'
                    else:
                        self.server.budget.take('failed',8,60)
                        raise Invalid(403,'口令错误')
                if data.get('action') in ('submit','leadNew','rankSend','rankConfirm','rankUnlink'):self.server.budget.take('submits',60,60)
            else:
                photo=re.fullmatch('/picture/([a-f0-9]{32})',path)
                check(photo or path in ('/catalog','/honors'),'页面不存在',404)
            with pymysql.connect(**self.server.db,binary_prefix=True,charset='utf8mb4',cursorclass=pymysql.cursors.DictCursor) as db:
                with db.cursor() as c:
                    if post and data.get('action') in ('submit','leadNew','leadReview','leadReply','leadWithdraw'):c.execute('SET TRANSACTION ISOLATION LEVEL READ COMMITTED')
                    if not post:
                        if path=='/honors':return self.reply(200,honors(c))
                        params=dict(parse_qsl(urlsplit(self.path).query,max_num_fields=10))
                        obj=public(c,photo[1] if photo else None,params)
                        if not photo and 'tasks' in obj:
                            obj['studies']=[k for k,name in [('YY-08','side'),('HY-10','approach')]
                                            if k in obj['tasks'] and all((HERE/'studies'/f'{name}-{v}.jpg').is_file() for v in ('before','after'))]
                        return self.reply(200,obj,'image/jpeg') if photo else self.reply(200,obj)
                    if data.get('action')=='progress':
                        self.server.budget.take('progress',60,60)
                        return self.reply(200,progress(c,data))
                    cookie=SimpleCookie(self.headers.get('Cookie','')).get(self.server.cookie)
                    sid=cookie.value if cookie else ''
                    me=hashlib.sha256(sid.encode()).digest()
                    if not sid or not one(c,'SELECT sid FROM visitors WHERE sid=%s FOR SHARE',(me,)):
                        check(data.get('action') in ('session','list','submit','leadList','rankStatus'),'请在原浏览器中操作',401)
                        self.server.budget.take('sessions',90,60)
                        self.sid=secrets.token_hex(32)
                        me=hashlib.sha256(self.sid.encode()).digest()
                        c.execute('INSERT INTO visitors VALUES (%s,%s)',(me,int(time.time()*1000)))
                    if data.get('action') in ('submit','leadNew','rankSend','rankConfirm','rankUnlink'):
                        # Serialize submissions for this visitor. Connection close releases the named lock.
                        check(one(c,'SELECT GET_LOCK(%s,3) AS acquired',(me.hex(),))['acquired']==1,'请稍后再提交',429)
                    if data.get('action') in rank_mail.ACTIONS:
                        result=rank_mail.handle(c,me,role,data,getattr(self.server,'rank_mail',None))
                    else:result=act(c,me,role,data)
                db.commit()
            if isinstance(result,tuple):
                raw,name=result
                return self.reply(200,raw,'application/octet-stream' if name else 'image/jpeg',name)
            self.reply(200,result)
        except Invalid as e:self.reply(e.args[0],{'message':e.args[1]})
        except pymysql.IntegrityError:self.reply(409,{'message':'记录已审核或关联已变更'})
        except pymysql.MySQLError:self.reply(503,{'message':'数据库暂不可用，请保留原稿'})
        except (ValueError,TypeError,RecursionError):self.reply(400,{'message':'请检查输入格式'})
        finally:
            if acquired:LARGE_REQUESTS.release()

class Pool(ThreadingHTTPServer):
    def get_request(self):
        connection,addr=super().get_request()
        connection.settimeout(20)
        return connection,addr

    def process_request(self,request,addr):
        if not SLOTS.acquire(blocking=False):
            self.shutdown_request(request)
            return
        try:super().process_request(request,addr)
        except Exception:
            SLOTS.release()
            raise

    def process_request_thread(self,*args):
        try:super().process_request_thread(*args)
        finally:SLOTS.release()

def make(home,fixture):
    import pymysql  # Require the driver before binding, never for in-memory role tests.
    port=18943 if fixture else 8942
    db=json.loads((home/'connection.json').read_text())
    name='ymy39_sandbox' if fixture else 'ymy39_community'
    if db['database']!=name or db['user'] in ('','root') or not db['unix_socket']:
        raise ValueError('请核对独立库、套接字和账号')
    server=Pool(('127.0.0.1',port),Handler)
    server.host='127.0.0.1:'+str(port)
    server.cookie=COOKIE+str(port)
    server.db=db
    server.key=(home/'review-key.txt').read_bytes().strip()
    server.editor=(home/'editor-key.txt').read_bytes().strip()
    if len(server.editor)<32 or len(server.key)<32 or server.editor==server.key:raise ValueError('需要两个独立口令')
    server.budget=Budget()
    return server

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('home',type=Path)
    p.add_argument('--fixture',action='store_true')
    p.add_argument('--rank-mail',type=Path,help='显式启用邮箱验证的独立配置')
    p.add_argument('--public-origin',help='同源 HTTPS 代理的固定来源，路径为 /community/')
    args=p.parse_args()
    if args.fixture and args.rank_mail:p.error('模拟库禁止连接邮件服务')
    with make(args.home,args.fixture) as server:
        if args.public_origin:mount_https(server,args.public_origin)
        print(args.public_origin+'/community/' if args.public_origin else 'http://'+server.host+'/',flush=True)
        server.serve_forever()
