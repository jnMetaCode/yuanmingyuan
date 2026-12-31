import {suggestion} from '../tools/contribution39/community/handoff.js'
import tasks from '../tools/contribution39/targets.json' with {type:'json'}
import {share39} from './exchange39.js'

export function selection39(get,drafts,download){
 const pane=get('[data-selection]'),list=get('[data-candidates]'),toggle=get('[data-pick]')
 const chosen=new Set(),write=get('[data-export-selected]'),message=get('[data-message]')
 const reset=()=>{
  chosen.clear();list.replaceChildren();pane.hidden=true
  toggle.setAttribute('aria-expanded','false')
  toggle.disabled=!drafts.size
 }
 function count(){
  write.disabled=chosen.size===0||chosen.size>100
  write.textContent='导出交接单 · '+chosen.size
  get('[data-choice-count]').textContent=chosen.size>100?'一次最多 100 条，请减少选择。':'只交接勾选的内容。自拟问题会附上题目和地点。'
 }
 toggle.onclick=()=>{
  if(!pane.hidden){reset();return}
  message.textContent=''
  pane.hidden=false;toggle.setAttribute('aria-expanded','true')
  for(const [task,{text,source,topic,place}] of drafts){
   const custom=suggestion(task)
   const label=document.createElement('label'),check=document.createElement('input')
   check.type='checkbox';check.checked=false;check.disabled=!text.trim()||custom&&!topic.trim()
   const content=document.createElement('span')
   content.textContent=(custom?'自拟 · '+(place.trim()||'地点待核')+' · '+(topic.trim()||'请补写题目'):task+' · '+tasks[task][1])+'\n'+(text.trim()||'请先填写观察内容')+(source.trim()?'\n出处　'+source.trim():'')
   check.onchange=()=>{
    if(check.checked&&!check.disabled)chosen.add(task)
    else chosen.delete(task)
    count()
   }
   label.append(check,content);list.append(label)
  }
  count()
 }
 write.onclick=()=>{
  try{
   const items=Array.from(chosen,task=>({task,...drafts.get(task)}))
   download(share39(items),'V39-交接单-'+Date.now()+'.json','application/json')
   reset()
   message.textContent='已请求下载 '+items.length+' 条交接记录，未上传。请确认下载完成后只交给主持人，不要交出个人备份。'
  }catch(err){message.textContent=err.message}
 }
 get('[data-cancel-selection]').onclick=()=>{reset();toggle.focus()}
 return reset
}
