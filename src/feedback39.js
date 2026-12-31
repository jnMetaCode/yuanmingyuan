import {materialPicker} from './material39.js'
import {compareNotes39} from './compareNotes39.js'
import {correspondence39} from './readLetter39.js'
// Public task titles only. No credentials, submission data or attachments.
import {exitNotice39} from './leave39.js'
import {selection39} from './selectNotes39.js'
import tasks from '../tools/contribution39/targets.json' with {type:'json'}

import {noteText,saveNotes,loadNotes,suggestion,customLimit} from '../tools/contribution39/community/handoff.js'

export const questions={
 HY36:['石盆','哪一处能看出水口与放射槽的连接？请注明角度或剖面图号。'],
 'GS-06':['中屏','盾纹、炮身与裙甲如何叠合？请指出侧面或背面的依据。'],
 'DS-06':['石鱼','哪份记录能把展柜中的石鱼和原安装位置对应起来？'],
 'YY-06':['雕花柱','能否据柱号和同一高度的不同侧面，辨认叶片与果纹？']
}
const ids=Object.keys(tasks)
export const knownTask39=id=>typeof id==='string'&&Object.hasOwn(tasks,id)
export function searchTasks39(text){
 const words=text.trim().toUpperCase().split(/\s+/)
 return ids.filter(id=>words.every(w=>(id+' '+tasks[id].slice(0,2).join(' ')).toUpperCase().includes(w)))
}
export function destination39(id,loc,mounted){
 if(!knownTask39(id)||tasks[id][2])return null
 const local=['127.0.0.1','localhost','[::1]'].includes(loc.hostname)
 if(loc.protocol==='https:'&&mounted)return loc.origin+'/community/?task='+encodeURIComponent(id)
 if(local&&['http:','https:'].includes(loc.protocol)){
  const legacy=new URLSearchParams(loc.search).get('legacyJoin')==='1'
  return 'http://127.0.0.1:'+(legacy?'8941':'8942')+'/?task='+encodeURIComponent(id)
 }
 return null
}
export function noteText39(task,text,source=''){
 return noteText({task,text,source},tasks)
}

export function feedback39({standalone=false,stop=()=>{},onDrafts,localOnly=false,prompts={}}={}){
 const box=document.createElement(standalone?'main':'dialog')
 box.id='feedback39'
 box.setAttribute('aria-labelledby','feedbackTitle39')
 box.innerHTML=`
 <header><span>重返圆明园　 /　共研</span><button type="button" data-dismiss aria-label="关闭提交资料">×</button></header>
 <section>
 <h1 id="feedbackTitle39">提交资料</h1>
 <p class="notice39"></p>
 <a data-community hidden target="_blank" rel="noopener noreferrer"></a>
 <button data-local-option type="button" hidden>改为保存离线资料</button>
 <div data-leave hidden>
 <strong>切换页面前，请先保留记录</strong>
 <p data-leave-info></p>
 <button type="button" data-stay>留在本页</button>
 <button type="button" data-continue></button></div>

 <article><div><span data-place></span><b id="pending39"></b></div>
 <h2></h2><p data-prompt></p></article>
 <details><summary>换个景点或问题</summary>
 <nav aria-label="石雕专题"></nav>
 <button type="button" data-new>＋ 自拟核实问题 <small>目录里找不到？</small></button>
 <input type="search" placeholder="输入景名、构件或编号" maxlength="60" aria-label="查找任务" autocomplete="off">
 <div data-found aria-live="polite"></div>
 <button type="button" data-propose hidden>用这个关键词自拟问题</button><div data-list></div>
 <div data-pages><button type="button" data-prev>上一页</button><button type="button" data-next>下一页</button></div></details>

 <form autocomplete="off">
 <div data-custom hidden>
 <label>核实题目 <small>必填，最多 80 字</small><input data-topic maxlength="80" placeholder="例如，某座桥的旧称是否有别名？"></label>
 <label>相关景点或构件 <small>选填，不确定可留空</small><input data-location maxlength="60" placeholder="可写目录外的地名、建筑或构件"></label>
 </div>

 <label data-drop>
 <input type="file" data-material accept="image/jpeg,image/png,application/pdf" aria-label="选择照片或 PDF">
 <span data-choose>选择照片或 PDF</span>
 <small>可拖到这里 · JPG、PNG、PDF · 单件 ≤ 12 MB</small>
 </label>
 <div class="fileRow39"><strong data-file-info role="status"></strong><button type="button" data-remove hidden>移除</button></div>
 <label>你的发现<textarea required rows="2" maxlength="1500" placeholder="例如，照片中可以看到台阶边缘的纹饰。"></textarea></label>
 <label><span data-source-label>出处（选填）</span><input type="text" maxlength="240" placeholder="本人拍摄，或书名、页码等"></label>
 <details data-person>
 <summary>姓名和联系方式（选填）</summary>
 <label>姓名或昵称<input data-person-name maxlength="40" autocomplete="off" placeholder="留空即匿名"></label>
 <label>邮箱或手机号<input data-person-contact maxlength="254" autocomplete="off" placeholder="方便主持人联系你"></label>
 <small>填写后会随 ZIP 保存一张未加密的联系卡，仅私下交给主持人。不会写进草稿或自动上榜。</small>
 </details>
 <label data-ack hidden><input data-consent type="checkbox"><span>我有权提供原件，已检查定位、人像和联系方式。<small>资料包未加密，保留原件元数据。附件不会存入草稿。</small></span></label>
 <button data-save type="submit">保存文字记录</button>
 <output role="status"></output>
 <p class="delivery39">附件选填，也可以只写文字。</p>
 </form>
 <details data-tools><summary>我的草稿、备份与交接</summary>
 <p class="intro39">这里只管理文字。刷新前请备份并核对。</p>
 <div class="actions39"><button type="button" data-copy>复制文字</button><button type="button" data-clear-note>清空本条</button></div>
 <div class="drafts39">
 <button type="button" data-drafts>我的草稿 · 0</button>
 <button type="button" data-backup>备份全部</button>
 <button type="button" data-verify>核对备份</button>
 <button type="button" data-pick aria-expanded="false">选择交接</button>
 <button type="button" data-import>读入记录</button>
 <button type="button" data-read-letter>读主持人来信</button>
 <input hidden type="file" data-notes accept=".txt,.json" aria-label="选择文字记录或备份">
 </div>
 <div data-protection></div>
 <div data-selection hidden>
 <strong>选择交给主持人的文字</strong>
 <div data-candidates></div><p data-choice-count role="status"></p>
 <button type="button" data-export-selected disabled>导出交接单</button>
 <button type="button" data-cancel-selection>取消</button></div>
 <div data-saved hidden></div>
 <div data-message role="status"></div>
 <div data-compare hidden>
 <strong data-compare-title tabindex="-1"></strong>
 <div data-differences></div>
 <p data-compare-hint role="status"></p>
 <button type="button" data-use-fields disabled>替换勾选项</button>
 <button type="button" data-keep-draft>保留本页稿</button>
 <button type="button" data-stop-compare>关闭全部对照</button></div>
 <div data-letter-panel hidden></div>
 </details>
 </section>`
 document.body.append(box)
 const get=s=>box.querySelector(s),nav=get('nav'),form=get('form'),search=get('[type=search]'),list=get('[data-list]')
 const text=get('textarea'),source=get('[type=text]'),status=get('output'),link=get('[data-community]')
 const materials=materialPicker(get),tools=get('[data-tools]')
 const topic=get('[data-topic]'),placeField=get('[data-location]')
 const drafts=new Map(),pending=new Set(),notify=exitNotice39()
 const resetSelection=selection39(get,drafts,download)
 const leave=get('[data-leave]'),proceed=get('[data-continue]')
 let next=null
 const mail=correspondence39(get,download,()=>{ticket++;protection()})
 const comparison=compareNotes39(get,drafts,pending,(task,merged)=>{
  drafts.set(task,merged);pending.add(task);choose(task);tools.open=true
  message.textContent='已更新一条本页草稿。请重新备份并核对，未提交。'
 })
 function protection(){
  comparison.refresh()
  const unverified=mail.dirty()
  notify(pending.size>0||unverified)
  get('[data-protection]').textContent=pending.size?'有 '+pending.size+' 条改动尚未核对备份。':drafts.size?'当前记录均已从文件读入或核对。':''
  if(unverified)get('[data-protection]').textContent+=' 另有补证待核对，请使用“导出补证”和“核对补证”。'
  get('[data-verify]').disabled=!drafts.size
  if(next){
   get('[data-leave-info]').textContent=pending.size?'还有 '+pending.size+' 条改动未核对。请点下方“备份全部”，再用“核对备份”选择下载的文件。':'可以继续切换。新页面需用“读入记录”打开备份。'
   if(unverified)get('[data-leave-info]').textContent=(pending.size?get('[data-leave-info]').textContent:'')+' 来信补证不在草稿中，请单独导出并核对。'
   proceed.textContent=pending.size||unverified?'放弃未核对的改动并切换':'继续切换'
  }
 }
 function cancelLeave(){next=null;leave.hidden=true}
 get('[data-stay]').onclick=()=>{cancelLeave();box.close()}
 proceed.onclick=()=>{
  if(!next)return
  const go=next
  cancelLeave();notify(false);box.close()
  try{go()}finally{setTimeout(protection,1000)}
 }
 if(!standalone)box.onclose=()=>{if(!box.open){ticket++;materials.reset();cancelLeave();resetSelection();comparison.close()}}

 let current='',initial='',ticket=0,page=0
 const button=(name,fn)=>{
  const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b
 }
 function choose(id){
  const custom=suggestion(id)
  if(!custom&&!knownTask39(id))return
  ticket++
  materials.reset();tools.open=false
  current=id;get('article').hidden=false
  const [place,title,paused]=custom?['待主持人查重','提出新的核实问题',false]:tasks[id]
  get('[data-custom]').hidden=!custom
  topic.required=custom;topic.disabled=placeField.disabled=!custom
  topic.value=drafts.get(id)?.topic||'';placeField.value=drafts.get(id)?.place||''
  get('#pending39').textContent=custom?'自拟线索':id;get('[data-place]').textContent=place
  get('h2').textContent=title
  get('[data-prompt]').textContent=custom?'可补充未收录的地点、称呼、图档或体验问题。线索不会自动入库。马、猪、兔首仍暂停收集。':paused?'此项暂停收集。请另选任务。':questions[id]?.[1]||prompts[id]||'请区分亲眼所见、文献记载和个人推断。'
  form.hidden=paused
  text.value=drafts.get(id)?.text||'';source.value=drafts.get(id)?.source||''
  status.textContent=''
  const url=!localOnly&&!document.querySelector('meta[name="ymy-static39"]')&&destination39(id,location,document.querySelector('meta[name="ymy-community"][content="/community/"]'))
  link.hidden=!url;link.removeAttribute('href')
  if(url){
   link.href=url
   link.textContent=url.startsWith('http:')?'打开本机上传页（需启动服务） ↗':'上传资料并提交审核 ↗'
  }
  const localOption=get('[data-local-option]')
  localOption.hidden=!(url&&url.startsWith('https:'))
  form.hidden=paused||!localOption.hidden
  localOption.onclick=()=>{form.hidden=false;localOption.hidden=true;get('.notice39').textContent='这里仅保存本机文件。送审请在上传页重新选择原件。'}
  get('.notice39').textContent=paused?'该任务暂停收集。':url?'在上传页选文件并送审，收到回执后可查进度。':'离线版 · 保存后需自行交给主持人，不能直接送审。'
  nav.replaceChildren()
  for(const key of new Set([initial,...Object.keys(questions)].filter(knownTask39))){
   const b=button(questions[key]?.[0]||'原任务',()=>choose(key))
   b.setAttribute('aria-pressed',String(id===key));nav.append(b)
  }
  get('details').open=false
  get('[data-saved]').hidden=true
  get('[data-message]').textContent=''
  updateSaved()
  box.scrollTop=0
 }
 function updateSaved(){
  resetSelection();protection()
  onDrafts?.([...drafts.keys()])
  const list=get('[data-saved]')
  get('[data-drafts]').textContent='我的草稿 · '+drafts.size
  get('[data-backup]').disabled=!drafts.size
  get('[data-drafts]').setAttribute('aria-expanded',String(!list.hidden))
  if(list.hidden){list.replaceChildren();return}
  if(!drafts.size){list.textContent='还没有暂存文字。写下观察后可在这里切换草稿。';return}
  list.replaceChildren(...Array.from(drafts,([id,d])=>{
   const caption=suggestion(id)?'自拟 · '+(d.place.trim()||'地点待核')+' · '+(d.topic.trim()||d.text.trim().slice(0,26)||'待补题目'):id+'　'+tasks[id][1]
   return button(caption,()=>choose(id))
  }))
 }
 get('[data-drafts]').onclick=()=>{
  const list=get('[data-saved]');list.hidden=!list.hidden;updateSaved()
 }
 function download(data,name,mime){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type:mime}))
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 const message=get('[data-message]'),picker=get('[data-notes]')
 const notebook=()=>saveNotes(Array.from(drafts,([task,item])=>({task,...item})),tasks)
 let verifying=false,mailPick=''
 get('[data-backup]').onclick=()=>{
  try{
   download(notebook(),'V39-我的草稿-'+Date.now()+'.json','application/json')
   message.textContent='已请求下载 '+drafts.size+' 条个人草稿。请用“核对备份”选择保存的 JSON。交给主持人请用“选择交接”或“保存文字记录”。'
  }catch(err){message.textContent=err.message}
 }
 function pick(check,action=''){
  mailPick=action;verifying=check;picker.accept=check||action?'.json':'.txt,.json';picker.value='';picker.click()
 }
 get('[data-read-letter]').onclick=()=>pick(false,'letter')
 get('[data-answer-restore]').onclick=()=>pick(false,'restore')
 get('[data-answer-check]').onclick=()=>pick(false,'check')
 get('[data-import]').onclick=()=>pick(false)
 get('[data-verify]').onclick=()=>pick(true)
 picker.onchange=async()=>{
  const file=picker.files[0],n=++ticket,check=verifying,action=mailPick
  verifying=false;mailPick=''
  if(!file)return
  try{
   if(action){
    message.textContent=''
    await mail.read(file,action,()=>n===ticket&&(standalone||box.open))
    return
   }
   if(!check)comparison.close()
   if(check&&!/\.json$/i.test(file.name))throw Error('请核对“备份全部”下载的个人 JSON。')
   const rows=await loadNotes(file,tasks,check)
   if(n!==ticket||(!standalone&&!box.open)){message.textContent='页面已变动，未读入。请重新选择文件。';return}
   if(check){
    const same=rows.length===drafts.size&&rows.every(r=>{
     const d=drafts.get(r.task)
     return d&&d.text.trim()===r.text&&d.source.trim()===r.source&&
      (!suggestion(r.task)||d.topic.trim()===r.topic&&d.place.trim()===r.place)
    })
    if(same){pending.clear();protection()}
    message.textContent=same?'核对通过，'+rows.length+' 条草稿与文件内容一致。':'文件与本页草稿不同，未覆盖任何记录。请重新备份后再核对。'
    return
   }
   const added=rows.filter(row=>!drafts.has(row.task))
   const existing=rows.filter(row=>drafts.has(row.task))
   if(customCount()+added.filter(r=>suggestion(r.task)).length>customLimit)throw Error('读入后自拟问题会超过 100 条，请在空白页恢复。')
   for(const {task,...item} of added)drafts.set(task,item)
   if(added.length)choose(added[0].task)
   tools.open=true
   const skipped=existing.length,conflicts=comparison.open(existing)
   message.textContent='已读入 '+added.length+' 条，未提交。'+(skipped?'已保留 '+skipped+' 条同编号暂存文字，未覆盖。':'')+(conflicts?'其中 '+conflicts+' 条有差异，请在下方对照。':'')
  }catch(err){
   if(n===ticket){
    message.textContent=err.message
    if(action==='check'||action==='restore')get('[data-answer-state]').textContent=err.message
   }
  }
  finally{if(picker.files[0]===file)picker.value=''}
 }
 function results(next=0){
  const matches=searchTasks39(search.value)
  const pages=Math.ceil(matches.length/12)
  page=Math.max(0,Math.min(next,pages-1))
  get('[data-found]').textContent=matches.length?'共 '+matches.length+' 项　'+(page+1)+' / '+pages+' 页':'目录中没有找到。可以换个关键词，或用搜索词起草新问题。'
  get('[data-propose]').hidden=!!matches.length
  list.replaceChildren(...matches.slice(page*12,page*12+12).map(id=>button(id+'  '+tasks[id].slice(0,2).join(' · ')+(tasks[id][2]?'（暂停）':drafts.has(id)?'（有暂存）':''),()=>{choose(id);get('summary').focus()})))
  list.scrollTop=0
  get('[data-pages]').hidden=pages<2
  get('[data-prev]').disabled=page===0
  get('[data-next]').disabled=page+1>=pages
 }
 search.oninput=()=>results()
 get('[data-prev]').onclick=()=>results(page-1)
 get('[data-next]').onclick=()=>results(page+1)
 get('details').ontoggle=()=>{if(get('details').open)results()}
 form.oninput=()=>{
  if(!current||form.hidden)return
  ticket++;status.textContent=''
  const extra=suggestion(current)?{topic:topic.value,place:placeField.value}:{}
  if(text.value.trim()||source.value.trim()||extra.topic?.trim()||extra.place?.trim()){
   drafts.set(current,{...extra,text:text.value,source:source.value});pending.add(current)
  }else{drafts.delete(current);pending.delete(current)}
  message.textContent=comparison.edited(current)?'本页稿有变动，已关闭对照。可重新读入文件。':'';updateSaved()
 }
 function customCount(){return [...drafts.keys()].filter(suggestion).length}
 function startSuggestion(seed=''){
  if(customCount()>=customLimit){
   tools.open=true;message.textContent='已暂存 100 条自拟问题。请先备份并另开一页。'
   return
  }
  const id='NEW-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
  if(drafts.has(id)){message.textContent='请重新新建一条线索。';return}
  if(knownTask39(current))initial=current
  search.value=''
  choose(id)
  if(seed){topic.value=seed;form.oninput()}
  topic.focus()
 }
 get('[data-new]').onclick=()=>startSuggestion()
 get('[data-propose]').onclick=()=>startSuggestion(search.value.trim().slice(0,80))
 const recordText=()=>noteText({task:current,text:text.value,source:source.value,
  ...(suggestion(current)?{topic:topic.value,place:placeField.value}:{})},tasks)
 get('[data-clear-note]').onclick=()=>{
  materials.reset();topic.value=placeField.value=''
  text.value=source.value='';form.oninput();status.textContent='已清空本条暂存文字。'
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  ticket++
  try{
   const record=recordText()
   if(materials.active){
    const stamp=ticket
    await materials.pack(text.value,source.value,record,data=>{
     if(ticket!==stamp)return
     download(data,current+'-资料-'+Date.now()+'.zip','application/zip')
     status.textContent='已请求下载 ZIP，尚未送审。请确认保存成功，再私下交给主持人。'
    })
    return
   }
   download('\ufeff'+record,current+'-V39-'+Date.now()+'.txt','text/plain;charset=utf-8')
   status.textContent='已请求下载文字记录，未提交。'
  }catch(err){status.textContent=err.message}
 }
 get('[data-copy]').onclick=async()=>{
  const n=++ticket
  let record
  try{record=recordText()}catch(err){status.textContent=err.message;return}
  try{
   await navigator.clipboard.writeText(record)
   if(n===ticket)status.textContent='已复制文字，未提交。'
  }catch{
   if(n===ticket)status.textContent='浏览器未允许复制，请使用“保存文字记录”。'
  }
 }
 if(standalone)get('[data-dismiss]').remove()
 else get('[data-dismiss]').onclick=()=>box.close()
 function open(id,showSaved=false){
  cancelLeave()
  if(!knownTask39(id)){
   if(standalone){
    ticket++;materials.reset();get('.notice39').textContent='请选择景点或问题后再添加资料。';tools.open=true;current='';initial='';resetSelection();comparison.close()
    nav.replaceChildren();get('article').hidden=form.hidden=true
    text.value=source.value=topic.value=placeField.value=''
    link.hidden=true;link.removeAttribute('href');get('[data-local-option]').hidden=true
    // A shared link is only a search hint. Never create a draft from it automatically.
    search.value=typeof id==='string'&&/^[\p{L}\p{N} ·_-]{1,60}$/u.test(id)&&id.length<=60?id.trim():''
    get('[data-message]').textContent='链接中的任务编号无法识别。请先查找已有任务，未收录的内容可以自拟问题。'
    get('details').open=true;results();search.focus()
   }
   return false
  }
  stop();initial=id;search.value='';choose(id)
  if(!standalone&&!box.open)box.showModal()
  if(showSaved){if(!get('[data-local-option]').hidden)get('[data-local-option]').click();tools.open=true;get('[data-saved]').hidden=false;updateSaved();get('[data-drafts]').focus()}
  return true
 }
 open.beforeSwitch=go=>{
  if(!pending.size&&!mail.dirty()){go();return}
  const first=pending.values().next().value
  if(suggestion(first)){
   stop();choose(first)
   if(!box.open)box.showModal()
  }else if(first)open(first)
  else{stop();if(!box.open)box.showModal()}
  next=go;tools.open=true;leave.hidden=false;protection();box.scrollTop=0
  get('[data-stay]').focus()
 }
 open.newQuestion=()=>{
  stop();cancelLeave()
  if(!standalone&&!box.open)box.showModal()
  startSuggestion()
 }
 return open
}
