import {normalizeNote} from '../tools/contribution39/community/handoff.js'
import tasks from '../tools/contribution39/targets.json' with {type:'json'}

const labels={topic:'核实题目',place:'相关景点或构件',text:'观察与疑问',source:'公开出处'}
const changes=(here,row)=>Object.keys(labels).filter(k=>here[k]?.trim()!==row[k])

// File versions stay outside drafts, backups and handoff until explicitly chosen.
export function compareNotes39(get,drafts,pending,commit){
 const panel=get('[data-compare]'),heading=get('[data-compare-title]'),fields=get('[data-differences]')
 const apply=get('[data-use-fields]'),hint=get('[data-compare-hint]')
 let queue=[],choices=new Map()
 function close(){
  queue=[];choices.clear();fields.replaceChildren();heading.textContent=''
  panel.hidden=true;apply.disabled=true
 }
 function refresh(){
  const row=queue[0]
  if(!row)return
  const locked=pending.has(row.task)
  apply.disabled=locked||![...choices.values()].some(c=>c.checked)
  hint.textContent=locked?'本页这条有改动。请先“备份全部”并“核对备份”，再选用文件内容。也可以保留本页稿。':'勾选的字段将整项替换，未勾选的保留本页内容。请保留原文件。'
 }
 function show(){
  if(!queue.length){close();return}
  const row=queue[0],here=drafts.get(row.task)
  const title=tasks[row.task]?.[1]||here.topic.trim()||row.topic||'待补题目'
  panel.hidden=false
  heading.textContent='同号不同稿 · 剩 '+queue.length+' 条　'+title+' · '+row.task
  fields.replaceChildren();choices.clear()
  for(const k of changes(here,row)){
   const label=document.createElement('label'),check=document.createElement('input')
   check.type='checkbox';check.checked=false
   check.onchange=refresh
   choices.set(k,check)
   const name=document.createElement('strong')
   name.textContent='选用文件中的'+labels[k]
   label.append(check,name)
   for(const [prefix,value] of [['本页',here[k].trim()],['文件',row[k]]]){
    const p=document.createElement('span')
    p.textContent=prefix+'　'+(value||'（空白）')
    label.append(p)
   }
   fields.append(label)
  }
  fields.scrollTop=0;refresh();heading.focus()
 }
 function advance(){
  queue.shift()
  show()
 }
 get('[data-keep-draft]').onclick=advance
 get('[data-stop-compare]').onclick=close
 apply.onclick=()=>{
  const row=queue[0]
  if(!row||pending.has(row.task)||apply.disabled)return
  const merged={...drafts.get(row.task)}
  for(const [k,c] of choices)if(c.checked)merged[k]=row[k]
  try{normalizeNote({task:row.task,...merged},tasks)}
  catch{hint.textContent='选用后整条草稿会变空，请至少保留一项文字。';return}
  commit(row.task,merged)
  advance()
 }
 return {close,refresh,open(rows){
  queue=rows.filter(r=>changes(drafts.get(r.task),r).length)
  show()
  return queue.length
 },edited(task){
  // Do not reuse field choices made against an earlier text.
  if(!queue.some(r=>r.task===task))return false
  close();return true
 }}
}
