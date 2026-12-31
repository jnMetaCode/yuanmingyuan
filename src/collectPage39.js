import {exitNotice39} from './leave39.js'
import {newLetter,letterFile,waiting,letterLimit} from './letters39.js'
import {desk39,phases,deskBytes,differences39} from './collect39.js'
import tasks from '../tools/contribution39/targets.json' with {type:'json'}
import {maxBytes,suggestion} from '../tools/contribution39/community/handoff.js'

const desk=desk39(),get=id=>document.getElementById(id),list=get('cards'),message=get('msg')
const scope=get('scope'),q=get('query'),kind=get('kind')
let page=0,dirty=false
const notify=exitNotice39()
function edited(value=true){
 dirty=value
 if(dirty)message.textContent=''
 notify(dirty)
 get('protection').textContent=dirty?(desk.total?'有未核对的改动，请备份后选择“核对备份”。':'还可以撤销最近一次移除。关闭本页将丢失这条撤销记录。'):desk.total?'当前清单与已读取的备份一致。':''
}
const element=(tag,text,cls='')=>{
 const el=document.createElement(tag)
 el.textContent=text;el.className=cls;return el
}
function options(select,row){
 for(const name of phases)if(name!=='待建题'||!row||suggestion(row.task)&&!row.related)select.add(new Option(name,name))
}
options(scope)
function count(){
 get('count').textContent=desk.total
 get('waitingOption').textContent='等待补证的来信 · '+desk.entries('','','waiting').length
 get('groups').textContent=new Set(desk.entries('','','listed').map(row=>row.task)).size
 get('newCount').textContent=desk.entries('','','new').length
 get('needs').textContent=desk.entries().filter(row=>!row.source).length
 get('left').textContent=desk.entries().filter(row=>row.phase!=='已整理').length
 get('checkBtn').disabled=get('save').disabled=!desk.total
 get('clear').disabled=!desk.total&&!desk.canUndo
 get('undo').hidden=!desk.canUndo
}
function download(raw,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const dialog=get('mailDialog'),body=get('mailBody'),type=get('mailKind'),preview=get('mailPreview')
let recipient=null,draft=null
function showDraft(note){
 draft=note
 preview.hidden=get('mailChange').hidden=get('mailConfirm').hidden=!note
 body.disabled=type.disabled=get('mailCreate').hidden=!!note
 preview.textContent=note?note.kind+'　'+note.id+'\n'+note.message:''
 get('mailError').textContent=''
}
function compose(row){
 recipient=row;body.value=''
 type.value=row.thread?.some(waiting)?'进度说明':'请补证'
 showDraft(null);dialog.showModal();body.focus()
}
body.oninput=()=>notify(dirty||!!body.value.trim())
get('mailCreate').onclick=()=>{
 try{
  if(type.value==='请补证'&&recipient.thread?.some(waiting))throw Error('已有待回复的请求，请重新下载原信或先结束等待。')
  showDraft(newLetter(type.value,body.value))
 }catch(e){get('mailError').textContent=e.message}
}
get('mailChange').onclick=()=>{showDraft(null);body.focus()}
function dismiss(){
 if(body.value.trim()&&!confirm('放弃尚未导出的来信文字？'))return
 dialog.close();recipient=null;draft=null;body.value=preview.textContent='';notify(dirty)
}
dialog.oncancel=e=>{e.preventDefault();dismiss()}
get('mailCancel').onclick=dismiss
function saveLetter(note){
 try{
  download(letterFile(note),'共研来信-'+note.id+'.json')
  message.textContent='已请求下载。请先备份并核对整理台，再点“核对来信”检查下载的文件。未自动发送。'
 }catch{message.textContent='下载失败，来信已留在本页，可从往来记录重新下载。请先备份。'}
}
get('mailConfirm').onclick=()=>{
 if(!draft||!dialog.open)return
 const note=draft
 try{desk.issue(recipient,note)}catch(e){get('mailError').textContent=e.message;return}
 recipient=null;draft=null;body.value=preview.textContent='';dialog.close();edited();render();saveLetter(note)
}
function correspondence(row){
 const box=element('div','','mailbox'),letters=row.thread||[]
 const composeBtn=element('button','写给参与者')
 composeBtn.onclick=()=>compose(row)
 if(letters.length){
  const details=element('details','')
  details.append(element('summary','往来记录 · '+letters.length+(letters.some(waiting)?'　等待补证':'')))
  for(const item of letters){
   const {letter,reply,closed}=item,section=element('section','')
   section.append(element('small',letter.kind+' · '+letter.id.slice(0,8)+(closed?' · 已结束等待':'')),element('p',letter.message))
   if(reply)section.append(element('p','补证　'+reply.text),element('p','出处　'+(reply.source||'未提供')))
   if(waiting(item)||letter.kind==='进度说明'){
    const again=element('button','重新下载来信')
    again.onclick=()=>saveLetter(letter);section.append(again)
   }
   if(waiting(item)){
    const stop=element('button','结束等待')
    stop.onclick=()=>{
     if(!confirm('结束后将不再接收这封信的补证。保留往来记录，继续吗？'))return
     desk.closeRequest(row,letter.id);edited();render()
    }
    section.append(stop)
   }
   details.append(section)
  }
  details.open=q.value.trim().length>0
  box.append(details)
 }
 if(letters.length<8)box.append(composeBtn)
 else box.append(element('p','这条记录已保存 8 封来信。'))
 return box
}
function compare(row,group){
 const current=group.indexOf(row)
 const box=element('details','','compare')
 const summary=element('summary','同号不同稿 · 第 '+(current+1)+' / '+group.length+' 份　对照差异')
 const picker=element('select',''),diff=element('div','')
 picker.setAttribute('aria-label','选择与第 '+(current+1)+' 份对照的记录')
 diff.setAttribute('aria-live','polite')
 for(const [i,record] of group.entries()){
  if(record!==row)picker.add(new Option('对照第 '+(i+1)+' 份 · '+record.phase,String(i)))
 }
 picker.value=String(current?current-1:1)
 function column(label,value){
  const col=element('div','')
  col.append(element('small',label),element('p',value||'（未填写）'))
  return col
 }
 picker.onchange=()=>{
  const index=Number(picker.value),other=group[index]
  const changes=differences39(row,other)
  diff.replaceChildren(element('p','仅列出 '+changes.length+' 项不同内容。'))
  for(const {label,here,there} of changes){
   const section=element('section',''),pair=element('div','','pair')
   pair.append(column('本条 · 第 '+(current+1)+' 份',here),column('对照 · 第 '+(index+1)+' 份',there))
   section.append(element('b',label),pair);diff.append(section)
  }
 }
 box.append(summary,element('p',row.task+'　按当前清单的导入顺序排列。编号不能证明作者身份或写作先后，请向参与者确认。'),
  element('p','每份的备注、进度和补证分别保留。可在本条备注中记下核对结果。'),picker,diff)
 picker.onchange()
 return box
}
function card(row,grouped){
 const card=element('article',''),title=element('div','', 'title')
 const custom=suggestion(row.task)
 const [site,name]=custom?[row.place||'地点待核',row.topic]:tasks[row.task]
 title.append(element('b',custom?'自拟线索':row.task,custom?'proposal':''),element('strong',site+' · '+name))
 const body=element('p',row.text,'body'),source=element('p',row.source?'出处　'+row.source:'未附公开出处','source')
 const group=element('div','','row'),phase=element('select',''),memo=element('textarea','')
 phase.setAttribute('aria-label',row.task+' 整理进度');options(phase,row);phase.value=row.phase;phase.disabled=!!row.thread?.some(waiting)
 memo.setAttribute('aria-label',row.task+' 整理备注');memo.maxLength=400;memo.rows=2
 memo.placeholder=custom?'可写下待补证的问题。备注只在内部备份，不会发给参与者。':'仅供整理人查看，可写下需补查的出处或待复看的机位。'
 memo.value=row.memo
 const remove=element('button','移除','subtle')
 phase.onchange=()=>{row.phase=phase.value;edited();render()}
 memo.oninput=()=>{row.memo=memo.value;edited()}
 remove.onclick=()=>{
  if(!confirm('从当前清单移除反馈、备注和全部往来？移除后无法匹配补证。原文件不受影响。'))return
  desk.remove(row);edited();render()
  message.textContent='已移除 '+row.task+' 的一条反馈。可撤销最近一次移除，新增、恢复或清空后失效。'
 }
 group.append(phase,remove);card.append(title,body,source,group,memo)
 if(custom){
  const box=element('div','','related')
  const summary=element('p',row.related?'已关联 '+row.related+' · '+tasks[row.related].slice(0,2).join(' · '):
   row.phase==='待建题'?'已标记待建题。如需关联，请先改回待整理。':'未关联目录。找不到对照项时，可把进度改为“待建题”。')
  box.append(summary)
  if(row.phase!=='待建题'){
   const query=element('input',''),select=element('select',''),link=element('button','关联任务')
   query.type='search';query.placeholder='查找编号、景点或构件';query.setAttribute('aria-label','查找可关联的目录任务')
   select.setAttribute('aria-label','选择关联任务')
   query.oninput=()=>{
    const words=query.value.trim().toUpperCase().split(/\s+/)
    const matches=Object.entries(tasks).filter(([id,[site,name,paused]])=>!paused&&words.every(w=>(id+' '+site+' '+name).toUpperCase().includes(w)))
    select.replaceChildren()
    select.add(new Option(matches.length?'选择任务（'+matches.length+' 项）':'无匹配任务',''))
    for(const [id,[site,name]] of matches)select.add(new Option(id+' · '+site+' · '+name,id))
    link.disabled=true
   }
   select.onchange=()=>{link.disabled=!select.value}
   query.oninput()
   function update(code){
    desk.link(row,code);edited();render()
    message.textContent=code?'已关联 '+code+'。原题保留，未修改目录。':'已解除关联，原题与备注保留。'
   }
   link.onclick=()=>update(select.value)
   const group=element('div','','row')
   group.append(query,select,link)
   if(row.related){
    const clear=element('button','解除关联')
    clear.onclick=()=>update('')
    group.append(clear)
   }
   box.append(group)
  }
  card.append(box)
  if(grouped)card.append(compare(row,grouped))
 }
 card.append(correspondence(row))
 return card
}
function render(){
 count()
 const groups=desk.variants()
 get('review').hidden=!groups.size
 get('reviewCount').textContent='共 '+groups.size+' 组自拟线索使用同一编号但内容不同。请展开卡片对照，原稿均已保留。'
 const rows=desk.entries(q.value,scope.value,kind.value)
 const pages=Math.max(1,Math.ceil(rows.length/8))
 page=Math.max(0,Math.min(page,pages-1))
 get('page').textContent=rows.length+' 条　'+(page+1)+' / '+pages+' 页'
 get('prev').disabled=!page;get('next').disabled=page+1===pages
 list.replaceChildren(...rows.slice(page*8,page*8+8).map(row=>card(row,groups.get(row.task))))
 if(!rows.length)list.append(element('p',desk.total?'没有匹配的反馈，请调整筛选条件。':'导入单条 TXT 或参与者勾选导出的交接单。清单最多 500 条。','empty'))
}
function reset(){page=0;q.value=scope.value=kind.value='';render()}
get('showVariants').onclick=()=>{
 page=0;q.value=scope.value='';kind.value='variants';render()
 get('kind').focus()
}
q.oninput=kind.onchange=scope.onchange=()=>{page=0;render()}
for(const [id,step] of [['prev',-1],['next',1]])get(id).onclick=()=>{page+=step;render();get('filter').scrollIntoView()}
async function read(file,ext,max){
 if(!file.name.toLowerCase().endsWith(ext)||file.size>max)throw Error('文件类型或大小不符。')
 const data=await file.arrayBuffer()
 return new TextDecoder('utf-8',{fatal:true}).decode(data)
}
function picker(id,listener){
 const input=get(id)
 get(id+'Btn').onclick=()=>{input.value='';input.click()}
 input.onchange=async()=>{
  if(!input.files.length)return
  get('workspace').inert=true
  try{await listener([...input.files])}
  catch(err){message.textContent=err.message}
  finally{input.value='';get('workspace').inert=false}
 }
}
picker('notes',async files=>{
 if(files.length>100)throw Error('一次最多选择 100 份。')
 let added=0,repeated=0
 const skipped=[]
 for(const [i,file] of files.entries()){
  try{
   if(desk.add(await read(file,'.txt',32768))){added++;edited()}
   else repeated++
  }catch{skipped.push(i+1)}
 }
 reset()
 message.textContent='新增 '+added+' 条，重复 '+repeated+' 条。'+(skipped.length?'未读入第 '+skipped.join('、')+' 份，请检查格式、任务状态、32 KiB 单份限制或清单容量。':'')
})
picker('selected',async([file])=>{
 const {added,repeated}=desk.addSelected(await read(file,'.json',maxBytes))
 if(added)edited()
 reset()
 message.textContent='交接单新增 '+added+' 条，重复 '+repeated+' 条。未包含整理备注或授权。'
})
picker('outgoing',async([file])=>{
 const {id,kind:type}=desk.checkLetter(await read(file,'.json',letterLimit))
 page=0;scope.value=kind.value=''
 q.value=id
 render()
 message.textContent='“'+type+'”与本页原信一致。'+(dirty?
  '清单还有未核对的改动，请先保存并核对最新整理备份。':
  '已定位原记录。请核实收件人，仅交出单份来信，勿交出整理备份。')
})
picker('answer',async([file])=>{
 const {id,repeated}=desk.accept(await read(file,'.json',letterLimit))
 if(!repeated)edited()
 page=0;scope.value=kind.value=''
 q.value=id
 render()
 message.textContent=repeated?'相同补证已在往来记录中，未重复加入。':'已归入原记录，保留原文与备注。请核对来源，再备份整理台。'
})
picker('check',async([file])=>{
 const same=desk.matches(await read(file,'.json',deskBytes))
 if(same)edited(false)
 message.textContent=same?'核对通过，'+desk.total+' 条反馈、往来记录、进度及备注与备份一致。':'备份与当前清单不同，请重新备份。清单未改动。'
})
picker('snapshot',async([file])=>{
 desk.restore(await read(file,'.json',deskBytes));edited(false);reset()
 message.textContent='已从备份恢复 '+desk.total+' 条记录。'
})
get('save').onclick=()=>{
 try{
  download(desk.backup(),'共研整理-私用-'+Date.now()+'.json')
  message.textContent='已请求下载全部记录及备注。请用“核对备份”选择下载的 JSON，文件仅供内部整理。'
 }catch(err){message.textContent=err.message}
}
get('undo').onclick=()=>{
 if(!desk.undo())return
 edited();reset()
 message.textContent='已恢复反馈、整理进度与备注，已重置筛选。'
}
get('clear').onclick=()=>{
 if(!confirm('清空本页全部反馈、备注和撤销记录？请先确认已保存备份。'))return
 desk.clear();edited(false);reset();message.textContent='已清空本页，原文件未改动。'
}

reset()
