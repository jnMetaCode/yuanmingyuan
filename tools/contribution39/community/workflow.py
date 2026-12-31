import hashlib, re, time

class Invalid(Exception):pass

def check(condition,msg,code=400):
    if not condition:raise Invalid(code,msg)

def field(data,key,limit,least=0):
    v=data.get(key,'')
    check(isinstance(v,str) and least<=len(v.strip())<=limit and '\0' not in v,'请检查填写内容和字数')
    return v.strip()

def one(c,sql,args=()):
    c.execute(sql,args)
    return c.fetchone()

def events(c,me,uid,*labels):
    digest=hashlib.sha256(uid.encode('ascii')).digest()
    for label in labels:
        c.execute('INSERT INTO contribution_events(record_digest,actor,event_type,occurred) VALUES (%s,%s,%s,%s)',
                  (digest,me,label,int(time.time()*1000)))

def paginate(c,data,fields,tables,args,order,select_args=()):
    value=data.get('page','0')
    check(re.fullmatch('[0-9]{1,7}',str(value)),'页码无效')
    total=one(c,'SELECT COUNT(*) n '+tables,args)['n']
    page=min(int(value),max(0,(total-1)//12))
    c.execute('SELECT '+fields+' '+tables+' ORDER BY '+order+' LIMIT 12 OFFSET %s',
              (*select_args,*args,page*12))
    return dict(total=total,page=page,rows=c.fetchall())

def public(c,uid,params):
    if uid:
        r=one(c,'SELECT a.preview FROM catalog k JOIN attachments a ON k.id=a.id WHERE k.id=%s AND k.pictured=1',(uid,))
        check(r and r['preview'],'内容不存在',404)
        return r['preview']
    args=[]
    tables='FROM catalog WHERE 1'
    scene=field(params,'scene',80)
    query=field(params,'q',120)
    if scene:
        tables+=' AND scene=%s'
        args.append(scene)
    if query:
        tables+=" AND LOCATE(LOWER(%s),LOWER(CONCAT_WS(' ',code,scene,title,excerpt)))>0"
        args.append(query)
    result=paginate(c,params,'id,code,excerpt,reviewed,pictured',tables,args,'reviewed DESC,id DESC')
    result['items']=result.pop('rows')
    if params.get('only')!='items':
        c.execute('SELECT code,scene,title,paused FROM tasks ORDER BY scene,code')
        result['tasks']={r['code']:[r['scene'],r['title'],bool(r['paused'])] for r in c}
    return result

def submitter(data):
    name=field(data,'privateName',40)
    contact=field(data,'contact',254)
    nickname=field(data,'nickname',16)
    check(not re.search(r'[\x00-\x1f\x7f]',name+contact+nickname),'请勿在署名和联系方式中填写控制字符')
    if contact:
        mail=re.fullmatch(r'[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+',contact)
        phone=re.fullmatch(r'\+?[0-9]{7,15}',re.sub(r'[ ()-]','',contact))
        check(mail or phone,'请填写邮箱或手机号，也可以留空')
    if data.get('joinRank') is True:
        check(re.fullmatch(r'[a-zA-Z\u3400-\u9fff]{1,16}',nickname),'请另填公开昵称，仅用汉字或英文字母，最多 16 字')
    else:
        check(not nickname,'公开昵称需要本人同意上榜')
    return name,contact,nickname

def honors(c):
    # A browser identity is private. Count distinct approved tasks, even after supplements.
    c.execute("""WITH eligible AS (
      SELECT COALESCE(l.mailbox_key,s.author) AS identity_key,s.task,i.nickname,
             ROW_NUMBER() OVER (PARTITION BY COALESCE(l.mailbox_key,s.author) ORDER BY s.created DESC,s.id DESC) AS pos
      FROM submitter_info i JOIN submissions s ON s.id=i.id
      JOIN reviews r ON r.id=s.id JOIN tasks t ON t.code=s.task
      LEFT JOIN rank_links l ON l.author=s.author
      WHERE i.rank_visible=1 AND i.nickname<>'' AND r.verdict='可作参考'
        AND r.reviewer<>s.author AND t.paused=0
    ) SELECT MAX(CASE WHEN pos=1 THEN nickname END) AS nickname,COUNT(DISTINCT task) AS points
      FROM eligible GROUP BY identity_key ORDER BY points DESC,nickname,identity_key LIMIT 20""")
    return dict(rows=c.fetchall())

def records(c,me,role,data):
    # An editor sees approved references and their scope, never the original files or private notes.
    editor=role=='editor'
    tables="""FROM submissions s LEFT JOIN attachments a ON s.id=a.id LEFT JOIN reviews r ON s.id=r.id
              JOIN tasks t ON t.code=s.task"""
    if not editor:tables+=' LEFT JOIN submitter_info i ON i.id=s.id'
    tables+=' WHERE 1'
    args=[]
    if editor:
        tables+=" AND r.verdict='可作参考' AND s.author<>%s AND r.reviewer<>%s"
        args.extend([me,me])
    elif role!='reviewer':
        tables+=' AND s.author=%s'
        args.append(me)
    state=field(data,'state',8)
    if state:
        check(state in ['待核对','需补证','可作参考','不采纳'],'无效状态')
        tables+=" AND COALESCE(r.verdict,'待核对')=%s"
        args.append(state)
    query=field(data,'q',120)
    if query:
        tables+=" AND LOCATE(LOWER(%s),LOWER(CONCAT_WS(' ',s.id,s.task,t.scene,t.title,r.scope"
        tables+=",s.body,s.source" if not editor else ""
        tables+=")))>0"
        args.append(query)
    fields="""s.id,s.task,s.created,s.author=%s AS mine,r.scope,r.listed,r.reviewed,
              COALESCE(r.verdict,'待核对') AS status"""
    if not editor:fields+=',s.parent,s.body,s.source,s.excerpt,s.share_image,a.ext,a.size,r.feedback'
    if not editor:
        fields+=',i.private_name,i.contact,i.nickname,i.rank_visible'
    result=paginate(c,data,fields,tables,args,'r.id IS NULL DESC,s.created DESC,s.id DESC',(me,))
    rows=result['rows']
    if rows:
        by_id={r['id']:r for r in rows}
        marks=','.join(['%s']*len(rows))
        for r in rows:r.update(history=[],decisions=[])
        c.execute(f"""SELECT s.id,e.event_type,e.occurred FROM submissions s JOIN contribution_events e
                      ON e.record_digest=UNHEX(SHA2(s.id,256)) WHERE s.id IN ({marks}) ORDER BY e.seq""",tuple(by_id))
        for item in c:by_id[item.pop('id')]['history'].append(item)
        c.execute(f"""SELECT id,seq,verdict,revision,explanation,decided FROM model_decisions
                      WHERE id IN ({marks}) ORDER BY seq""",tuple(by_id))
        for item in c:by_id[item.pop('id')]['decisions'].append(item)
    return dict(**result,admin=role=='reviewer',role=role)

def decide(c,me,uid,data,now):
    # Submission row is already locked. A decision cannot overwrite the review.
    r=one(c,"SELECT reviewer FROM reviews WHERE id=%s AND verdict='可作参考'",(uid,))
    check(r and r['reviewer']!=me,'须由另一位建模人员处理已核对材料',403)
    last=one(c,'SELECT seq,verdict FROM model_decisions WHERE id=%s ORDER BY seq DESC LIMIT 1',(uid,))
    check(data.get('previous')==(last['seq'] if last else 0),'处理记录已变动，请刷新',409)
    verdict=field(data,'verdict',8,1)
    if last and last['verdict']=='模型采纳':allowed=['撤销采纳']
    elif last and last['verdict']=='暂缓采用':allowed=['模型采纳']
    else:allowed=['模型采纳','暂缓采用']
    check(verdict in allowed,'当前记录不支持此操作',409)
    revision=field(data,'revision',40,1)
    explanation=field(data,'explanation',350,8)
    check(data.get('confirmed') is True,'请确认模型版本和处理范围')
    c.execute('INSERT INTO model_decisions(id,verdict,revision,explanation,decided) VALUES (%s,%s,%s,%s,%s)',
              (uid,verdict,revision,explanation,now))
    events(c,me,uid,verdict)
    return dict(id=uid)
