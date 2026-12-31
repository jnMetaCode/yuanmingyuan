"""Private text-only queue. No entries in tasks, submissions or public views."""
import hashlib
import re
import unicodedata
from workflow import check, field, events, one, paginate

ACTIONS=('leadNew','leadList','leadReview','leadReply','leadWithdraw')
VERDICTS=('需补证','已关联','待建题','暂不收录')

def clean(data,key,size,minimum=0,multiline=False):
    text=field(data,key,size,minimum)
    check(not re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ud800-\udfff]',text),'请检查文字格式')
    check(multiline or not re.search(r'[\r\n\t\u2028\u2029]',text),'题目、地点与出处应为单行')
    return text

def allowed(data,*keys):
    check(set(data)<=set(keys)|{'action'},'自拟线索仅接收私有文字，不附文件或公开授权')

def lead_list(c,me,role,data):
    allowed(data,'page','state')
    tables="""FROM leads l LEFT JOIN lead_steps s ON s.id=l.id AND
              s.revision=(SELECT MAX(h.revision) FROM lead_steps h WHERE h.id=l.id) WHERE 1"""
    args=[]
    if role=='author':
        tables+=' AND l.author=%s'
        args.append(me)
    state=field(data,'state',12)
    if state:
        check(state in ('待核对',*VERDICTS),'未知进度')
        tables+=" AND COALESCE(s.status,'待核对')=%s"
        args.append(state)
    result=paginate(c,data,"""l.id,l.topic,l.place,l.body,l.source,l.created,l.author=%s AS mine,
            COALESCE(s.status,'待核对') AS status,COALESCE(s.revision,0) AS revision""",
            tables,args,'COALESCE(s.occurred,l.created) DESC,l.id DESC',(me,))
    result['role']=role
    rows={row['id']:row for row in result['rows']}
    if rows:
        for row in rows.values():row['steps']=[]
        marks=','.join(['%s']*len(rows))
        c.execute(f"""SELECT id,revision,status,remark,related,occurred FROM lead_steps
                    WHERE id IN ({marks}) ORDER BY id,revision""",tuple(rows))
        for step in c:rows[step.pop('id')]['steps'].append(step)
    return result

def handle(c,me,role,data,op,now):
    check(role in ('author','reviewer'),'仅限作者及审核人',403)
    if op=='leadList':return lead_list(c,me,role,data)
    if op=='leadNew':
        check(role=='author','请先退出管理',403)
        allowed(data,'topic','place','body','source','ok','nonce')
        check(data.get('ok') is True,'请先确认文字可供内部核对')
        nonce=field(data,'nonce',32,32)
        check(re.fullmatch('[a-f0-9]{32}',nonce),'请检查请求标识')
        uid=hashlib.sha256(b'private-lead/'+me+nonce.encode()).hexdigest()[:32]
        topic=clean(data,'topic',80,1)
        place=clean(data,'place',60)
        ident=re.sub(r'\s','',unicodedata.normalize('NFKC',topic+'|'+place))
        check(not re.search(r'HY-F[123](?!\d)|[马馬猪豬兔]首',ident,re.I),'这项任务暂停收集')
        body=clean(data,'body',1500,1,True)
        source=clean(data,'source',240)
        previous=one(c,'SELECT author,topic,place,body,source FROM leads WHERE id=%s FOR UPDATE',(uid,))
        if previous:
            check(previous==dict(author=me,topic=topic,place=place,body=body,source=source),'重试内容已变化，请核对记录',409)
            return dict(id=uid,repeated=True)
        digest=hashlib.sha256(('lead:'+uid).encode()).digest()
        check(not one(c,"SELECT 1 FROM contribution_events WHERE record_digest=%s AND event_type='撤回'",(digest,)),
              '这条线索已经撤回',409)
        n=one(c,"SELECT COUNT(*) n FROM contribution_events WHERE actor=%s AND event_type='投稿' AND occurred>%s",
              (me,now-86400000))['n']
        check(n<30,'24 小时内最多 30 份，含目录投稿和撤回记录',429)
        c.execute('INSERT INTO leads (id,author,topic,place,body,source,created) VALUES (%s,%s,%s,%s,%s,%s,%s)',
                  (uid,me,topic,place,body,source,now))
        events(c,me,'lead:'+uid,'投稿')
        return dict(id=uid)
    uid=field(data,'id',32,32)
    check(re.fullmatch('[a-f0-9]{32}',uid),'线索编号无效')
    row=one(c,'SELECT author FROM leads WHERE id=%s FOR UPDATE',(uid,))
    check(row and (role=='reviewer' or row['author']==me),'线索不可用',404)
    mine=row['author']==me
    if op=='leadWithdraw':
        allowed(data,'id')
        check(mine and role=='author','仅原作者可撤回',403)
        events(c,me,'lead:'+uid,'撤回')
        c.execute('DELETE FROM leads WHERE id=%s',(uid,))
        return dict(id=uid)
    review=op=='leadReview'
    check((review and role=='reviewer' and not mine) or
          (op=='leadReply' and role=='author' and mine),'请由另一位审核人核对，补证限原作者',403)
    # Parent is locked above. Read current steps at READ COMMITTED without granting UPDATE.
    last=one(c,'SELECT revision,status FROM lead_steps WHERE id=%s ORDER BY revision DESC LIMIT 1',(uid,))
    rev=last['revision'] if last else 0
    status=last['status'] if last else '待核对'
    check(type(data.get('revision')) is int and data['revision']==rev,'进度已变化，请刷新',409)
    remark=clean(data,'remark',700,4,True)
    related=None
    if review:
        allowed(data,'id','revision','remark','verdict','related')
        check(status=='待核对','当前无法审核',409)
        status=field(data,'verdict',12,1)
        check(status in VERDICTS,'请选择审核结论')
        related=field(data,'related',32) or None
        if status=='已关联':
            check(related and one(c,'SELECT code FROM tasks WHERE code=%s AND paused=0 FOR SHARE',(related,)),
                  '只能关联现有且未暂停的任务')
        else:check(not related,'只有选择已关联时才可指定任务')
    else:
        allowed(data,'id','revision','remark')
        check(status=='需补证','暂无补证要求',409)
        status='待核对'
    c.execute('INSERT INTO lead_steps (id,revision,actor,status,remark,related,occurred) VALUES (%s,%s,%s,%s,%s,%s,%s)',
              (uid,rev+1,me,status,remark,related,now))
    return dict(id=uid,revision=rev+1,status=status)
