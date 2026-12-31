import {rankLink} from './rank_link.js'
import {leadPanel} from './leads.js'
import {loadNotes,importFields} from './handoff.js'
const $=id=>document.getElementById(id)
let tasks,mode,page=0,secret='',parentId='',sequence=0
let studies=[],fetchNumber=0,minePage=0,filterTimer,privateTimer
const params=new URLSearchParams(location.search)
const view=params.get('view'),staffView=view==='staff'
let receiptId='',lookup=0
$('staff').hidden=!staffView
$('staff').open=staffView
$('staffLink').hidden=staffView
if(staffView)$('mine').prepend($('staff'))
function clearReceipt(){
 ++lookup
 receiptId=''
 $('receiptBox').hidden=true
 $('receipt').value=$('code').value=''
 $('receiptTask').textContent=$('copyState').textContent=$('status').textContent=''
 $('track').hidden=staffView
}
window.addEventListener('pagehide',clearReceipt)
function showReceipt(saved,task){
 receiptId=saved.id
 $('receiptBox').hidden=false
 $('track').hidden=true
 $('receiptTitle').textContent=saved.repeated?'已收到，无需重复提交':'已送审，请保存回执'
 $('receiptTask').textContent=tasks[task].slice(0,2).join(' · ')
 $('receipt').value=saved.receipt.match(/.{8}/g).join('-')
}
$('copyCode').onclick=async()=>{
 try{
  await navigator.clipboard.writeText($('receipt').value)
  $('copyState').textContent='回执码已复制'
 }catch{
  $('receipt').select()
  $('copyState').textContent='请手动复制选中的回执码'
 }
}
$('saveCode').onclick=()=>{
 const text=['重返圆明园 · 材料回执',$('receiptTask').textContent,$('receipt').value,
  '在共研图录的「查进度」页粘贴回执码。请妥善保管，勿公开分享。'].join('\n')
 const a=document.createElement('a')
 a.download='圆明园-材料回执.txt'
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
$('code').oninput=()=>{++lookup;$('status').replaceChildren()}
$('track').onsubmit=async e=>{
 e.preventDefault()
 const id=++lookup,box=$('status')
 box.textContent='查询中…'
 try{
  const row=await api('progress',{receipt:$('code').value.trim()})
  if(id!==lookup)return
  box.replaceChildren()
  add(box,'b',tasks[row.task].slice(0,2).join(' · '))
  add(box,'p',[row.status,row.listed?'摘要已公开':'未公开',row.decision].filter(Boolean).join(' · '))
  add(box,'small','提交于 '+new Date(row.created).toLocaleString())
  if(row.status==='需补证')add(box,'p','请用提交时的浏览器查看审核意见并补证。')
 }catch(err){if(id===lookup)box.textContent=err.message}
}


function say(text){$('notice').textContent=text;if(text)scrollTo(0,0)}
function run(fn){
 return async e=>{
  e?.preventDefault()
  const btn=e?.currentTarget
  if(btn)btn.disabled=true
  try{await fn()}catch(err){say(err.message)}
  finally{if(btn)btn.disabled=false}
 }
}
async function api(action,fields={}){
 const headers={'Content-Type':'application/json','X-YMY':'community'}
 if(secret)headers['X-Reviewer']=secret
 const r=await fetch('api',{method:'POST',headers,body:JSON.stringify({...fields,action}),
  signal:action==='progress'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined})
 if(!r.ok)throw Object.assign(Error((await r.json()).message),{status:r.status})
 return ['file','preview'].includes(action)?r.blob():r.json()
}
function add(box,tag,text=''){
 const el=document.createElement(tag);el.textContent=text;box.append(el);return el
}
function button(box,text,fn){
 const b=add(box,'button',text);b.onclick=run(fn);return b
}
function pick(code){
 $('task').replaceChildren()
 for(const [id,[scene,name,paused]] of Object.entries(tasks)){
  if(scene!==$('scene').value||paused)continue
  $('task').add(new Option(id+' · '+name,id))
 }
 if(!$('task').options.length)$('task').add(new Option($('scene').value?'暂无开放任务':'请先选择景点',''))
 if(code)$('task').value=code
 else if($('task').options.length>1)$('task').add(new Option('请选择相关位置或问题','',true,true),0)
 evidence()
}
function studyButton(el,code){
 if(!studies.includes(code))return
 const west=code==='YY-08',name=west?'side':'approach'
 const btn=button(el,'看模型前后对照',()=>{
  $('comparisonTitle').textContent=west?'远瀛观 · 西侧通行':'海晏堂 · 西池铺地'
  $('old').src='studies/'+name+'-before.jpg'
  $('latest').src='studies/'+name+'-after.jpg'
  $('note').textContent=west?'早期模型用整面墙封住西侧。后续版本撤下未获史料支持的挂饰，并试开通向窗前的门洞。门位与通行范围仍待核对。':'后续版本调整中路、两侧铺缝和林下明暗。具体宽度、石料与树位仍需实测资料。'
  $('compare').showModal()
 })
 btn.type='button';btn.className='compareBtn'
}
function evidence(){
 $('evidence').replaceChildren()
 studyButton($('evidence'),$('task').value)
}
$('task').onchange=()=>{clearApproval();evidence()}
$('dismiss').onclick=()=>$('compare').close()
function target(code){
 if(!code)return
 if(!Object.hasOwn(tasks,code)||tasks[code][2]){
  $('scene').selectedIndex=-1;pick()
  say('任务暂不可用，请手动选择其他任务。');return
 }
 $('scene').value=tasks[code][0];pick(code)
}
function changeTask(next){
 if($('task').value===next)return true
 if(($('body').value||$('source').value||$('file').files.length||hasPerson()||$('excerpt').value)&&
     !confirm('切换任务会清空尚未提交的内容。确定切换吗？'))return false
 $('send').reset();options();return true
}
function follow(row){
 edited=true
 parentId=row?.id||''
 $('link').hidden=!row
 $('link').firstElementChild.textContent=row?'补证关联 '+row.id.slice(0,8):''
 $('scene').disabled=$('task').disabled=!!row
 $('file').required=!!row
 $('attachmentTitle').textContent=row?'请附上补证文件':'附件选填'
}
async function draw(){
 const id=++fetchNumber
 const open=mode==='share',scene=$('filter').value,q=$('query').value.trim().toLowerCase()
 const focus=['HY-10','YY-08','ZD-06'].filter(code=>Object.hasOwn(tasks,code))
 const codes=[...new Set([...focus,...Object.keys(tasks)])]
 let total,rows
 if(open){
  const response=await fetch('catalog?'+new URLSearchParams({page,scene,q,only:'items'}))
  if(!response.ok)throw Error('读取公开材料失败，请刷新。')
  const data=await response.json()
  if(mode!=='share'||id!==fetchNumber)return
  rows=data.items;total=data.total;page=data.page
 }else rows=codes.map(code=>({code})).filter(r=>{
  const [s,t]=tasks[r.code]
  return (!scene||scene===s)&&[s,t,r.code,r.excerpt||''].join(' ').toLowerCase().includes(q)
 })
 total??=rows.length
 const pages=Math.max(1,Math.ceil(total/12))
 page=Math.min(page,pages-1)
 $('export').hidden=open||!rows.length
 $('export').onclick=()=>downloadTasks(rows)
 $('total').textContent='共 '+total+(open?' 条材料':' 个任务')
 $('list').replaceChildren()
 if(!open&&!rows.length)button($('list'),'目录未收录？自拟问题',()=>go('leads'))
 if(!rows.length)add($('list'),'p',open?'暂无符合条件的公开材料。':'暂无匹配任务，请更换关键词。')
 for(const row of open?rows:rows.slice(page*12,page*12+12)){
  const [s,t,paused]=tasks[row.code],a=add($('list'),'article')
  add(a,'small',s+'　／　'+row.code)
  add(a,'h2',t)
  if(open){
   if(row.pictured){
    const img=add(a,'img');img.alt=t+' · 经授权的缩略图';img.loading='lazy';img.src='picture/'+row.id
   }
   add(a,'p',row.excerpt)
   add(a,'small','可作参考 · '+new Date(row.reviewed).toLocaleDateString())
  }
  if(paused)add(a,'p','暂停收集')
  else button(a,open?'我也有线索':'提交资料',()=>{if(changeTask(row.code)){follow();go('write');target(row.code)}})
  studyButton(a,row.code)
 }
 $('page').textContent=(page+1)+' / '+pages
 $('paging').hidden=pages===1;$('prev').disabled=page===0;$('next').disabled=page===pages-1
}
function downloadTasks(rows){
 const data=Object.fromEntries(rows.map(({code})=>[code,tasks[code]]))
 const a=document.createElement('a')
 a.download='核实任务.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function catalog(){
 const r=await fetch('catalog')
 if(!r.ok)throw Error('清单暂不可用，请稍后刷新。')
 const data=await r.json()
 studies=data.studies||[]
 if(!tasks){
  $('scene').add(new Option('请选择景点',''))
  for(const scene of new Set(Object.values(data.tasks).map(v=>v[0]))){
   for(const name of ['filter','scene'])$(name).add(new Option(scene,scene))
  }
  tasks=data.tasks;pick();$('submit').disabled=false
 }
 tasks=data.tasks
}
const leads=leadPanel({$,api,add,button,run,say,tasks:()=>tasks})
$('newLead').onclick=run(()=>go('leads'))
$('leadStaff').onclick=run(async()=>{
 await leads.show(true)
 $('leadPanel').scrollIntoView()
})
const closeRank=rankLink($,api,showHonors)
let boardVersion=0
async function showHonors(){
 const id=++boardVersion,box=$('rankRows')
 box.textContent='正在读取…'
 const res=await fetch('honors',{cache:'no-store'})
 if(!res.ok){box.textContent='暂时无法读取，请稍后再试。';return}
 const {rows}=await res.json()
 if(id!==boardVersion||mode!=='honors')return
 box.replaceChildren()
 if(!rows.length)add(box,'p','暂无上榜记录。提交资料时可自愿选择参加。')
 let rank=0
 rows.forEach(({nickname,points},i)=>{
  if(!i||points!==rows[i-1].points)rank=i+1
  const line=add(box,'div');line.className='boardRow'
  add(line,'b',String(rank));add(line,'span',nickname);add(line,'strong',String(points))
 })
}
async function go(to){
 if(!tasks)return
 closeRank()
 clearReceipt()
 say('');mode=to;page=0;scrollTo(0,0)
 clearTimeout(filterTimer);clearTimeout(privateTimer)
 if(to!=='write'){importEpoch++;$('noteFile').value='';$('noteState').textContent=''}
 if(to!=='mine'){
  ++sequence;secret='';$('key').value='';$('records').replaceChildren()
  $('manage').hidden=true;resetSearch()
 }
 for(const el of document.querySelectorAll('nav button'))el.setAttribute('aria-current',el.dataset.go===to?'page':'false')
 for(const id of ['write','mine','catalog','honors'])$(id).hidden=id!==(to==='share'||to==='browse'?'catalog':to)
 leads.close()
 if(to==='honors')return showHonors()
 if(to==='leads')return leads.show(false)
 if(to==='mine')return records()
 if(to==='write')return
 if(to==='share'){
  $('list').replaceChildren()
  $('paging').hidden=$('export').hidden=true
  $('total').textContent='正在读取…'
 }
 $('headline').textContent=to==='browse'?'核实清单':'公开材料'
 $('intro').textContent=to==='browse'?'选择想了解的景点，查找有待核实的建筑、陈设与环境。':'按景点和关键词查阅全部经授权与复核的摘要。缩略图须另行授权，原件仅供内部核对。'
 $('query').value='';$('filter').value=''
 await draw()
}
function card(row,role){
 const admin=role==='reviewer',editor=role==='editor' 
 const box=add($('records'),'article')
 add(box,'small',row.status+(row.listed?' · 已公开':' · 未公开')+'　／　'+row.task+' · '+new Date(row.created).toLocaleString())
 add(box,'h2',tasks[row.task][1])
 if(!editor){
  add(box,'p','提交人　'+(row.private_name||'匿名')+(row.nickname?'　·　榜单昵称 '+row.nickname+(row.rank_visible?'（已计入）':row.status==='待核对'?'（待核对）':'（未上榜）'):''))
  if(row.contact){
   const privateCard=add(box,'details')
   add(privateCard,'summary','查看联系方式')
   add(privateCard,'p',row.contact)
  }
 }
 if(row.body)add(box,'p',row.body)
 if(row.source)add(box,'p','出处　'+row.source)
 if(row.excerpt)add(box,'p','拟公开摘要　'+row.excerpt+(row.share_image?'（含缩略图）':'（仅文字）'))
 add(box,'small','编号 '+row.id+(row.parent?'　关联 '+row.parent:''))
 if(row.feedback)add(box,'p','审核意见　'+row.feedback+(row.scope?'　适用范围　'+row.scope:''))
 if(editor)add(box,'p','可参考范围　'+row.scope)
 const last=row.decisions.at(-1)
 if(row.status==='可作参考'){
  add(box,'b',last?last.verdict+' · '+last.revision:'可作参考，尚无模型采纳记录')
 }
 const trail=add(box,'details')
 add(trail,'summary','审核与采纳历程')
 trail.open=!!last
 const steps=add(trail,'ol')
 const events=row.history
 if(!events.some(e=>e.event_type==='投稿'))events.unshift({event_type:'投稿',occurred:row.created})
 if(row.reviewed&&!events.some(e=>e.event_type===row.status))events.splice(1,0,{event_type:row.status,occurred:row.reviewed})
 let i=0
 for(const item of events){
  const li=add(steps,'li')
  add(li,'small',new Date(item.occurred).toLocaleString())
  add(li,'strong',item.event_type)
  if(['暂缓采用','模型采纳','撤销采纳'].includes(item.event_type)){
   const d=row.decisions[i++]
   if(d)add(li,'p',d.revision+' · '+d.explanation)
  }
 }
 studyButton(box,row.task)
 if(row.ext){
  if(row.ext!=='pdf')button(box,'查看缩略图',async()=>{
   const img=add(box,'img');img.alt='投稿缩略图'
   img.src=URL.createObjectURL(await api('preview',{id:row.id}))
   img.onload=img.onerror=()=>URL.revokeObjectURL(img.src)
  })
  button(box,'下载原件 · '+row.ext.toUpperCase(),async()=>{
   const a=document.createElement('a')
   a.download=row.id+'.'+row.ext;a.href=URL.createObjectURL(await api('file',{id:row.id}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
 }
 const update=async(action,data={})=>{
  await api(action,{id:row.id,...data})
  if(action==='withdraw'&&(receiptId===row.id||receiptId==='recovered'))clearReceipt()
  await records()
  say('已更新记录')
 }
 if(editor){
  const select=add(add(box,'label','模型处理'),'select')
  const choices=last?.verdict==='模型采纳'?['撤销采纳']:last?.verdict==='暂缓采用'?['模型采纳']:['暂缓采用','模型采纳']
  for(const v of choices)select.add(new Option(v,v))
  const revision=add(add(box,'label','核对的模型版本'),'input')
  revision.maxLength=40
  const why=add(add(box,'label','说明使用范围或原因，至少 8 字'),'textarea')
  why.maxLength=350
  const confirmVersion=add(add(box,'label','已核对该版本及处理范围，只登记实际决定'),'input')
  confirmVersion.type='checkbox'
  button(box,'登记处理结果',()=>update('decide',{verdict:select.value,previous:last?.seq||0,revision:revision.value.trim(),explanation:why.value.trim(),confirmed:confirmVersion.checked}))
  return
 }
 if(row.nickname)button(box,admin?'撤下榜单昵称':'取消本条上榜',()=>update('leaveRank'))
 if(row.mine&&(row.private_name||row.contact))button(box,'删除提交人信息',async()=>{
  if(confirm('删除这份资料的姓名和联系方式，同时取消本条上榜？资料和审核记录将保留。'))await update('forgetInfo')
 })
 if(row.listed)button(box,'取消公开',()=>update('unlist'))
 if(row.mine){
  if(row.status==='需补证')button(box,'补充图证',()=>{if(changeTask(row.task)){go('write');target(row.task);follow(row)}})
  button(box,'撤回',async()=>{
   if(!confirm('删除本条原件、摘要、审核及采纳说明？保留操作日志和单独提交的补件。'))return
   if(parentId===row.id)follow()
   await update('withdraw')
  })
 }else if(admin&&row.status==='待核对'){
  const input=(title,tag)=>add(add(box,'label',title),tag)
  const verdict=input('核对结论','select')
  for(const s of ['需补证','不采纳','可作参考'])verdict.add(new Option(s,s))
  const feedback=input('审核意见 · 至少 4 字','textarea'),scope=input('适用范围 · 列作参考时必填','input')
  const checked=input('已核对来源','input');checked.type='checkbox'
  const listed=row.excerpt?input('已检查隐私与授权，同意公开上述摘要'+(row.share_image?'和缩略图':''),'input'):null
  if(listed)listed.type='checkbox'
  const rank=row.nickname?input('已核对公开昵称“'+row.nickname+'”，同意本条计入贡献榜','input'):null
  if(rank){
   rank.type='checkbox';rank.disabled=true
   verdict.onchange=()=>{rank.disabled=verdict.value!=='可作参考';if(rank.disabled)rank.checked=false}
  }
  button(box,'确认审核',()=>update('review',{verdict:verdict.value,feedback:feedback.value,scope:scope.value,checked:checked.checked,listed:!!listed?.checked,rankChecked:!!rank?.checked}))
 }
}
function resetSearch(){
 minePage=0;$('state').value='';$('find').value=''
}
async function records(){
 leads.close()
 $('leadStaff').hidden=true
 const id=++sequence
 say('')
 $('records').replaceChildren();$('count').textContent='';$('minePages').hidden=true
 const result=await api('list',{page:minePage,state:$('state').value,q:$('find').value.trim()})
 if(id!==sequence||mode!=='mine')return
 const editor=result.role==='editor'
 $('mineTitle').textContent=editor?'建模登记':result.admin?'审核队列':'我的记录'
 $('leadStaff').hidden=result.role!=='reviewer'
 $('manage').hidden=!secret
 $('role').textContent=editor?'仅可登记模型决定':'审核材料'
 $('state').disabled=editor
 minePage=result.page
 const pages=Math.ceil(result.total/12)
 $('minePages').hidden=pages<=1
 $('minePage').textContent=(minePage+1)+' / '+pages
 $('older').disabled=minePage===0;$('newer').disabled=minePage+1>=pages
 $('count').textContent='共 '+result.total+' 条记录'
 if(!result.rows.length)add($('records'),'p','暂无记录')
 else for(const row of result.rows)card(row,result.role)
}
$('find').oninput=$('state').onchange=()=>{
 clearTimeout(privateTimer);++sequence;minePage=0
 privateTimer=setTimeout(run(records),240)
}
$('older').onclick=()=>{minePage--;run(records)();scrollTo(0,0)}
$('newer').onclick=()=>{minePage++;run(records)();scrollTo(0,0)}
function personHint(){
 $('personHint').textContent=$('joinRank').checked?'参加贡献榜':hasPerson()?'已填写':'可匿名'
}
function hasPerson(){return $('privateName').value.trim()||$('contact').value.trim()||$('joinRank').checked}
function personData(){
 const privateName=$('privateName').value.trim(),contact=$('contact').value.trim()
 const joinRank=$('joinRank').checked,nickname=joinRank?$('nickname').value.trim():''
 function issue(key,msg){
  $('person').open=true
  $(key).setAttribute('aria-invalid','true')
  $('personError').textContent=msg
  $(key).focus()
  return null
 }
 if(contact&&!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(contact)&&!/^\+?[0-9]{7,15}$/.test(contact.replace(/[ ()-]/g,'')))
  return issue('contact','请填写邮箱或手机号，也可以留空。')
 if(joinRank&&!/^[a-zA-Z\u3400-\u9fff]{1,16}$/.test(nickname))return issue('nickname','请另填公开昵称，仅用汉字或英文字母，最多 16 字。')
 return privateName||contact||joinRank?{privateName,contact,joinRank,nickname}:{}
}
function clearPersonError(){
 $('personError').textContent=''
 for(const key of ['contact','nickname'])$(key).removeAttribute('aria-invalid')
}
$('privateName').oninput=personHint
$('contact').oninput=$('nickname').oninput=()=>{clearPersonError();personHint()}
$('joinRank').onchange=()=>{
 clearPersonError()
 const enabled=$('joinRank').checked
 $('rankChoice').hidden=$('nickname').disabled=!enabled
 if(enabled)$('nickname').focus()
 else $('nickname').value=''
 personHint()
}
function options(){
 const file=$('file').files[0],attached=!!file
 $('fileInfo').hidden=!attached
 $('fileSize').textContent=file?file.name+' · '+(file.size<1024?file.size+' B':file.size<1048576?Math.ceil(file.size/1024)+' KB':(file.size/1048576).toFixed(2)+' MB'):''
 $('fileAction').textContent=file?'重新选择':'选择照片或 PDF'
 const issue=!file?'':!['image/jpeg','image/png','application/pdf'].includes(file.type)?'请选择 JPG、PNG 或 PDF':file.size>12*1048576?'文件超过 12 MiB':!file.size?'文件为空':''
 $('file').setCustomValidity(issue)
 if(issue)$('fileSize').textContent+=' · '+issue
 $('source').required=attached
 $('source').minLength=attached?4:0
 $('sourceHint').textContent=attached?'附件出处 · 至少 4 字':'出处 · 可选'
 const allow=$('allow').checked,photo=allow&&['image/jpeg','image/png'].includes($('file').files[0]?.type)
 $('optional').hidden=!allow;$('excerpt').disabled=!allow;$('excerpt').required=allow
 $('imageOption').hidden=!photo
 if(!photo)$('picture').checked=false
}
$('allow').onchange=options
$('removeFile').onclick=()=>{edited=true;$('file').value='';$('file').onchange()}
function clearApproval(){
 $('ok').checked=false
 $('picture').checked=false
}
$('file').onchange=()=>{clearApproval();options()}
const drop=$('drop')
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
drop.ondragleave=()=>drop.classList.remove('over')
drop.ondrop=e=>{
 e.preventDefault();drop.classList.remove('over')
 if($('submit').disabled)return
 if(e.dataTransfer.files.length!==1){say('一次请拖入一个文件，原选择未更改。');return}
 $('file').files=e.dataTransfer.files
 $('file').dispatchEvent(new Event('input',{bubbles:true}))
 $('file').onchange()
}
$('scene').onchange=()=>{clearApproval();pick()}
$('cancel').onclick=()=>follow()
$('query').oninput=$('filter').onchange=()=>{clearTimeout(filterTimer);page=0;++fetchNumber;filterTimer=setTimeout(run(draw),mode==='share'?240:0)}
$('prev').onclick=()=>{page--;run(draw)();scrollTo(0,0)}
$('next').onclick=()=>{page++;run(draw)();scrollTo(0,0)}
$('reload').onclick=run(async()=>{await catalog();await draw()})
$('refresh').onclick=run(records)
$('enter').onclick=run(async()=>{
 resetSearch();$('state').disabled=false;secret=$('key').value.trim();$('key').value=''
 try{await records();say('')}catch(e){secret='';$('manage').hidden=true;throw e}
})
$('leave').onclick=run(async()=>{secret='';resetSearch();$('manage').hidden=true;await records();say('')})
for(const btn of document.querySelectorAll('nav button'))btn.onclick=run(()=>go(btn.dataset.go))
// Drafts are opt-in. A pending receipt contains no private text or file data.
const draftKey='ymy39.guest.draft',pendingKey='ymy39.guest.pending'
function storeTab(key,value){
 try{
  if(value)sessionStorage.setItem(key,JSON.stringify(value))
  else sessionStorage.removeItem(key)
  return true
 }catch{return false}
}
function readTab(key){
 try{
  const item=JSON.parse(sessionStorage.getItem(key))
  if(item&&Object.hasOwn(tasks,item.task)&&Date.now()-item.at<86400000)return item
 }catch{}
 storeTab(key,null)
 return null
}
let pending=null,draft=null,edited=true,importEpoch=0
$('send').onreset=()=>{
 clearPersonError()
 $('person').open=false;$('rankChoice').hidden=$('nickname').disabled=true
 $('personHint').textContent='可匿名'
 $('send').oninput()
}
$('send').oninput=()=>{
 edited=true;importEpoch++;$('noteState').textContent='';$('noteFile').value=''
}
const labelFor=item=>tasks[item.task].slice(0,2).join(' · ')+'　'+new Date(item.at).toLocaleString()
function setDraft(item){
 if(!storeTab(draftKey,item)&&item){
  $('draftState').textContent='此浏览器无法暂存，请自行复制文字。'
  return
 }
 draft=item
 $('draft').hidden=!draft
 $('draftTask').textContent=draft?labelFor(draft):''
 $('draftState').textContent=draft?'文字已暂存，刷新后可在本标签页恢复。':''
}
// Selecting a file never grants consent and never sends a request.
function canFill(){
 if(!tasks||mode!=='write'||secret||$('submit').disabled||pending||parentId)
  throw Error('请先完成当前提交、核对回执或退出补证，再读入新记录。')
 if(['body','source','excerpt'].some(k=>$(k).value)||hasPerson()||$('file').files.length)
  throw Error('表单已有内容，未覆盖。请先暂存或另行保存。')
}
$('noteFile').onchange=async()=>{
 const file=$('noteFile').files[0],n=++importEpoch
 if(!file)return
 try{
  canFill()
  const task=$('task').value
  const rows=await loadNotes(file,tasks)
  if(n!==importEpoch)return
  canFill()
  if(rows.length!==1)throw Error('请选择单条记录。多条备份请先在任务页打开，再导出一条。')
  const item=importFields(rows[0],tasks)
  if(task!==$('task').value||task&&item.task!==task)throw Error('任务编号不一致，请先选择 '+item.task+'。')
  $('send').reset();target(item.task);follow();options()
  $('body').value=item.body;$('source').value=item.source
  $('noteState').textContent='已填入 '+item.task+'，未提交。请核对原文并自行确认授权。'
 }catch(err){if(n===importEpoch)$('noteState').textContent=err.message}
 finally{if(n===importEpoch)$('noteFile').value=''}
}
$('saveDraft').onclick=()=>{
 const task=$('task').value
 if(!task||!$('body').value.trim()){
  $('draftState').textContent='请先选好任务并写下你的发现。'
  return
 }
 if(draft&&!confirm('用当前文字替换本标签页的草稿？'))return
 setDraft({at:Date.now(),task,parent:parentId,body:$('body').value,source:$('source').value,
  excerpt:$('allow').checked?$('excerpt').value:'',attached:!!$('file').files.length})
}
$('removeDraft').onclick=()=>{if(confirm('删除暂存的文字？表单中的内容会保留。'))setDraft(null)}
$('restoreDraft').onclick=()=>{
 if(!draft||tasks[draft.task][2])return say('草稿对应的任务已暂停。')
 if(($('body').value||$('source').value||$('excerpt').value||hasPerson()||$('file').files.length)&&
     !confirm('恢复草稿将替换表单内容，并清除已选附件与授权。'))return
 $('send').reset();target(draft.task);follow(draft.parent?{id:draft.parent}:null)
 for(const k of ['body','source','excerpt'])$(k).value=draft[k]
 options()
 say('已恢复文字，请重新填写需要保留的联系方式并确认授权。'+(draft.attached?'请重新选择附件。':'')+
     (draft.excerpt?'重新勾选允许展示后可查看草稿中的摘要。':''))
}
function setPending(item,message){
 pending=item
 const stored=storeTab(pendingKey,item)
 $('recovery').hidden=!item
 $('submit').textContent=item?'用原内容重试':'提交审核'
 $('pendingTask').textContent=item?labelFor(item):''
 $('pendingState').textContent=(message||'先查询是否收到，避免重复提交。查询不会再次上传。')+
  (stored?'':' 本浏览器无法暂存查询记录，请保留当前页面。')
}
$('forgetPending').onclick=()=>{
 if(confirm('清除后无法再用本页找回这份回执。已提交的材料不会撤回。'))setPending(null)
}
function busy(active){
 $('submit').disabled=active
 $('send').inert=active
 $('draft').inert=active
 $('recovery').inert=active
 $('handoff').inert=active
 $('evidence').inert=active
 document.querySelector('nav').inert=active
 $('staffLink').inert=active
 $('transfer').hidden=!active
}
function phase(text,percent){
 $('phase').textContent=text
 if(percent===undefined)$('meter').removeAttribute('value')
 else $('meter').value=percent
}
function received(item,saved,preserve=false){
 setPending(null)
 if(draft&&draft.task===item.task&&draft.at===item.draftAt)setDraft(null)
 if(!preserve){follow();$('send').reset();options();target(item.task)}
 resetSearch()
 const refresh=go('mine')
 showReceipt(saved,item.task)
 say(preserve?'上次提交已收到。新写的内容仍留在「提交资料」中。':saved.repeated?'已确认收到，无需重复提交。':'已提交，等待审核。')
 refresh.catch(()=>{if(mode==='mine'&&receiptId===saved.id)say('已收到材料。列表刷新失败，请保存回执。')})
}
$('checkPending').onclick=run(async()=>{
 const item=pending
 if(!item)return
 const preserve=edited&&!!($('body').value||$('file').files.length||$('source').value||$('excerpt').value)
 busy(true);phase('正在核对上次提交…')
 try{
  const row=await api('progress',{receipt:item.receipt})
  if(row.task!==item.task)throw Error()
  received(item,{receipt:item.receipt,id:'recovered',repeated:true},preserve)
 }catch(err){
  $('pendingState').textContent=err.status===404?'暂未查到。稍后再查，或用原内容重试。若已撤回，请清除查询记录。':'暂时无法确认，请联网后再查。'
 }finally{busy(false)}
})
function upload(fields,receipt,file,fileHash){
 return new Promise((resolve,reject)=>{
  const request=new XMLHttpRequest()
  request.open('POST','api')
  request.setRequestHeader('Content-Type',file?'application/octet-stream':'application/json')
  request.setRequestHeader('X-YMY','community')
  request.responseType='json'
  request.timeout=120000
  request.upload.onprogress=e=>{
   if(!e.lengthComputable)return
   const n=Math.floor(100*e.loaded/e.total)
   phase('正在上传 '+n+'%',n)
  }
  request.upload.onload=()=>phase('上传完成，正在核验材料…')
  request.onerror=request.onabort=request.ontimeout=()=>reject(Error('未收到提交结果'))
  request.onload=()=>{
   const result=request.response
   if(request.status===200&&result?.receipt===receipt&&typeof result.id==='string'&&/^[0-9a-f]{32}$/.test(result.id))return resolve(result)
   const err=Error(result?.message||'未收到有效回执')
   err.rejected=request.status>=400&&request.status<500&&!!result?.message
   reject(err)
  }
  const metadata={...fields,receipt,action:'submit'}
  if(!file)return request.send(JSON.stringify(metadata))
  // 4-byte network-order length, UTF-8 metadata, then the original File.
  const header=new TextEncoder().encode(JSON.stringify({...metadata,fileHash}))
  const size=new DataView(new ArrayBuffer(4))
  size.setUint32(0,header.length)
  request.send(new Blob([size,header,file]))
 })
}
const hex=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('')
async function digest(bytes){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))}
$('send').onsubmit=run(async()=>{
 if($('submit').disabled)return
 if(secret)throw Error('请先退出管理')
 if(!Object.hasOwn(tasks,$('task').value)||tasks[$('task').value][2])throw Error('请选择景点和相关问题。')
 if(!$('ok').checked)throw Error('请确认资料授权。')
 if([...$('body').value.trim()].length<8)throw Error('请用至少 8 个字说明你的发现。')
 const file=$('file').files[0]
 const identity=personData()
 if(!identity)return
 const fields={task:$('task').value,body:$('body').value,source:$('source').value,ok:$('ok').checked,
  ...identity,parent:parentId,share:$('allow').checked,excerpt:$('allow').checked?$('excerpt').value:'',picture:$('picture').checked}
 busy(true);phase('正在准备材料…');say('')
 try{
  if(file){
   if([...fields.source.trim()].length<4)throw Error('请补充至少 4 字的资料出处')
   if(file.size>12*1024*1024)throw Error('文件超过 12 MiB')
   fields.mime=file.type
  }
  let fileHash=''
  if(file){
   try{fileHash=await digest(await file.arrayBuffer())}
   catch{throw Error('无法核验附件，请重新选择原文件。')}
  }
  const signature=await digest(new TextEncoder().encode(JSON.stringify([fields,fileHash])))
  if(pending&&pending.signature!==signature){
   $('pendingState').textContent='内容与上次不同。请先查询上次结果，或清除查询记录后另行提交。'
   $('recovery').scrollIntoView({block:'center'})
   return
  }
  const item=pending||{at:Date.now(),task:fields.task,signature,receipt:hex(crypto.getRandomValues(new Uint8Array(16))),
   draftAt:draft&&draft.body===fields.body&&draft.source===fields.source&&draft.excerpt===fields.excerpt?draft.at:null}
  const retry=!!pending
  edited=false
  setPending(item)
  $('recovery').hidden=true
  phase('正在上传…',0)
  let saved
  try{saved=await upload(fields,item.receipt,file,fileHash)}
  catch(err){
   if(err.rejected){
    if(!retry)setPending(null)
    else setPending(item,'请先核对之前是否已收到，确认无误后再清除查询记录。')
    throw err
   }
   setPending(item,'连接中断，无法确认服务器是否收到。请先查询，也可用原内容重试。')
   $('recovery').scrollIntoView({block:'center'})
   return
  }
  received(item,saved)
 }finally{busy(false)}
})
run(async()=>{
 await catalog();options()
 const code=params.get('task')
 if(!staffView){
  setDraft(readTab(draftKey))
  setPending(readTab(pendingKey))
 }
 await go(!staffView&&(code==='new'||view==='leads')?'leads':code||view==='write'||!view?'write':staffView||view==='mine'?'mine':view==='public'?'share':view==='honors'?'honors':'browse')
 if(mode!=='leads')target(code||pending?.task)
})()
