import {loadNotes,readyNote,suggestion} from './handoff.js'

export function leadFields(row,tasks){
 if(!suggestion(row?.task))throw Error('目录任务请到“提交资料”中读入。')
 const {topic,place,text,source}=readyNote(row,tasks)
 return {topic,place,body:text,source}
}
export function leadPanel({$,api,add,button,run,say,tasks}){
 const form=$('leadForm'),list=$('leadRows'),fields=['topic','place','body','source']
 let epoch=0,active=false,page=0,pending=null
 const values=()=>Object.fromEntries(fields.map(k=>[k,$('lead-'+k).value.trim()]))
 function close(){
  ++epoch;active=false;list.replaceChildren();$('leadPanel').hidden=true
  $('leadTotal').textContent='';$('leadPages').hidden=true
 }
 function show(staff){
  close();active=true;page=0;$('leadState').value=''
  $('leadPanel').hidden=false;form.hidden=staff
  $('leadHeading').textContent=staff?'自拟线索审核':'自拟核实问题'
  return refresh()
 }
 async function refresh(){
  const id=++epoch
  list.replaceChildren();$('leadPages').hidden=true;$('leadTotal').textContent='正在读取…'
  const result=await api('leadList',{page,state:$('leadState').value})
  if(id!==epoch||!active)return
  page=result.page
  const pages=Math.max(1,Math.ceil(result.total/12))
  $('leadTotal').textContent=result.total+' 条 · 第 '+(page+1)+' / '+pages+' 页'
  $('leadPages').hidden=pages===1
  $('leadPrev').disabled=!page;$('leadNext').disabled=page+1>=pages
  if(!result.rows.length)add(list,'p','暂无符合条件的线索。')
  for(const row of result.rows)card(row,result.role)
 }
 async function change(action,row,extra){
  const id=epoch
  await api(action,{id:row.id,...extra})
  if(active&&id===epoch){await refresh();say(action==='leadWithdraw'?'已撤回线索与补证。':'进度已更新。')}
 }
 function card(row,role){
  const a=add(list,'article')
  add(a,'small',row.status+'　·　'+(row.place||'地点待核'))
  add(a,'h2',row.topic);add(a,'p',row.body)
  add(a,'p',row.source?'出处　'+row.source:'未附出处')
  if(row.steps.length){
   const log=add(a,'ol')
   for(const s of row.steps){
    const item=add(log,'li')
    add(item,'small',(s.status==='待核对'?'作者补证':s.status)+'　'+new Date(s.occurred).toLocaleString())
    add(item,'p',s.remark)
    if(s.related)add(item,'p','关联 '+s.related+' · '+(tasks()[s.related]?.slice(0,2).join(' · ')||'目录已变化'))
   }
  }
  const staff=role==='reviewer'
  if(staff&&row.mine)add(a,'small','自己的线索须由另一位审核人处理。')
  if(staff&&!row.mine&&row.status==='待核对'||!staff&&row.mine&&row.status==='需补证'){
   const payload={revision:row.revision}
   let verdict,related
   if(staff){
    verdict=add(add(a,'label','审核结论'),'select')
    verdict.add(new Option('请选择结论',''))
    for(const v of ['需补证','已关联','待建题','暂不收录'])verdict.add(new Option(v,v))
    const label=add(a,'label','关联目录任务 · 保留原题')
    related=add(label,'select');label.hidden=true
    related.add(new Option('请选择现有任务',''))
    for(const [code,[place,title,paused]] of Object.entries(tasks()))
     if(!paused)related.add(new Option(code+' · '+place+' · '+title,code))
    verdict.onchange=()=>{label.hidden=verdict.value!=='已关联';related.value=''}
   }
   const remark=add(add(a,'label',staff?'给作者的说明':'补充观察或出处'),'textarea')
   remark.maxLength=700;remark.placeholder='4 至 700 字，请勿含个人信息'
   button(a,staff?'确认处理':'提交补证',async()=>{
    if(remark.value.trim().length<4)throw Error('请填写至少 4 字的说明。')
    if(staff&&(!verdict.value||verdict.value==='已关联'&&!related.value))throw Error('请选定处理结论和对应任务。')
    if(staff&&!confirm('确认处理这条线索？结论和说明将对作者可见。'))return
    await change(staff?'leadReview':'leadReply',row,{...payload,remark:remark.value.trim(),
     ...staff?{verdict:verdict.value,related:related.value}:{}})
   })
  }
  if(!staff&&row.mine)button(a,'撤回线索',async()=>{
   if(confirm('撤回将删除原文和全部审核、补证文字，无法恢复。确认撤回？'))await change('leadWithdraw',row,{})
  })
 }
 $('leadPick').onchange=run(async()=>{
  const file=$('leadPick').files[0],id=epoch
  $('leadPick').value=''
  if(!file)return
  const rows=await loadNotes(file,tasks())
  if(!active||id!==epoch||form.hidden)return
  if(rows.length!==1)throw Error('请从共研任务页单独导出一条自拟问题。')
  if(Object.values(values()).some(Boolean)||pending)throw Error('表单已有内容，未覆盖。')
  const data=leadFields(rows[0],tasks())
  for(const k of fields)$('lead-'+k).value=data[k]
  $('leadOK').checked=false;say('已读入，请核对文字。尚未提交。')
 })
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!active||form.hidden||form.inert)return
  const data=values(),content=JSON.stringify(data)
  if(!data.topic||!data.body||!$('leadOK').checked)return say('请填写题目、观察并确认授权。')
  if(pending&&pending.content!==content)return say('上次收件尚未确认。请刷新线索核对，再清除重试记录。')
  const id=epoch,retry=!!pending
  form.inert=true
  try{
   const nonce=pending?.nonce||crypto.randomUUID().replaceAll('-','')
   pending={content,nonce};$('leadForget').hidden=false
   const saved=await api('leadNew',{...data,nonce,ok:true})
   if(typeof saved?.id!=='string'||!(/^[0-9a-f]{32}$/).test(saved.id))throw Error('无法确认收件结果。')
   pending=null;form.reset();$('leadForget').hidden=true
   if(active&&id===epoch){
    page=0;$('leadState').value=''
    say('已收到，等待核对。请在原浏览器查看进度。')
    // A failed list read cannot undo an acknowledged write.
    const reading=refresh(),request=epoch
    try{await reading}catch{
     if(active&&request===epoch){
      $('leadTotal').textContent='列表刷新失败，请稍后再试。'
      say('线索已收到，列表刷新失败。请稍后刷新查看，无需再次提交。')
     }
    }
   }
  }catch(err){
   // A later refusal cannot tell us whether the first request was committed.
   if(!retry&&err.status>=400&&err.status<500&&err.status!==409){pending=null;$('leadForget').hidden=true}
   if(active&&id===epoch)say(err.message+(pending?'　请先刷新核对，同一页使用原文重试。':''))
  }finally{form.inert=false}
 }
 $('leadForget').onclick=()=>{
  if(confirm('已核对收到的记录？清除重试标记后再次发送可能重复。')){pending=null;$('leadForget').hidden=true}
 }
 $('leadState').onchange=run(()=>{page=0;return refresh()})
 $('leadRefresh').onclick=run(refresh)
 $('leadPrev').onclick=run(()=>{page--;return refresh()})
 $('leadNext').onclick=run(()=>{page++;return refresh()})
 return {close,show}
}
