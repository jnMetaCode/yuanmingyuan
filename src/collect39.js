import {checkedThread,waiting,readReply,letterFile,readLetter} from './letters39.js'
import {receive39} from './exchange39.js'
import tasks from '../tools/contribution39/targets.json' with {type:'json'}
import {readNotes,readyNote,suggestion} from '../tools/contribution39/community/handoff.js'

export const phases=['待整理','待查出处','待对照模型','待补证','待建题','已整理']
const format='ymy39-private-desk-3',legacy=['ymy39-private-desk-1','ymy39-private-desk-2']
// Eight rounds of text per item, up to 500 records, including UTF-8 and JSON escapes.
export const deskBytes=32*1024*1024
const limit=500
// Two people can name the same missing item. Ignore local draft handles
// when deduplicating, but keep differences in topic, place, text or source.
const key=row=>JSON.stringify(suggestion(row.task)?
 ['NEW',row.place,row.topic,row.text,row.source]:[row.task,row.text,row.source])
// A shared draft handle is a comparison hint only. Never copy workflow state between rows.
const fields=[['topic','题目'],['place','地点'],['text','观察与疑问'],['source','公开出处']]
export function differences39(row,other){
 if(!suggestion(row.task)||other.task!==row.task)throw Error('请选择同编号的自拟线索。')
 return fields.filter(([k])=>row[k]!==other[k]).map(([k,label])=>({label,here:row[k],there:other[k]}))
}
function entry(row,phase=phases[0],memo='',related=''){
 if(typeof related!=='string'||related&&(!suggestion(row.task)||!Object.hasOwn(tasks,related)||tasks[related][2]))
  throw Error('只能把自拟线索关联到未暂停的目录任务。')
 if(phase==='待建题'&&(!suggestion(row.task)||related))throw Error('待建题仅供未关联的自拟线索使用。')
 if(!row.text||!phases.includes(phase)||typeof memo!=='string'||memo.length>400||memo.includes('\0'))throw Error('记录或整理说明格式错误。')
 return {...row,phase,memo,...related?{related}:{}}
}
export function desk39(){
 const rows=new Map()
 let removed=null
 function current(row){
  if(rows.get(key(row))!==row)throw Error('原记录已变动，请重新选择。')
 }
 function find(id){
  for(const row of rows.values()){
   const part=row.thread?.find(item=>item.letter.id===id)
   if(part)return {row,part}
  }
 }
 function variants(){
  const groups=new Map()
  for(const row of rows.values()){
   if(!suggestion(row.task))continue
   if(!groups.has(row.task))groups.set(row.task,[])
   groups.get(row.task).push(row)
  }
  for(const [task,group] of groups)if(group.length<2)groups.delete(task)
  return groups
 }

 return {
  variants,
  get canUndo(){return removed!==null},
  get total(){return rows.size},
  add(raw){
   if(!raw.replace(/^\ufeff/,'').startsWith('重返圆明园 · 第 39 版 · 体验反馈'))throw Error('只接收单条 TXT。')
   const [row]=readNotes(raw,tasks)
   if(rows.has(key(row)))return false
   if(rows.size>=limit)throw Error('当前清单已满，请先保存备份。')
   rows.set(key(row),entry(row))
   removed=null
   return true
  },
  addSelected(raw){
   const records=receive39(raw)
   const unique=new Map(records.map(row=>[key(row),row]))
   const additions=[...unique.values()].filter(r=>!rows.has(key(r))).map(r=>entry(r))
   if(rows.size+additions.length>limit)throw Error('加入后将超过 500 条。本次交接单未读入，请另开整理台。')
   for(const row of additions)rows.set(key(row),row)
   if(additions.length)removed=null
   return {added:additions.length,repeated:records.length-additions.length}
  },
  link(row,code){
   if(rows.get(key(row))!==row||!suggestion(row.task))throw Error('请先选择自拟线索。')
   entry(row,row.phase,row.memo,code)
   if(code)row.related=code
   else delete row.related
  },
  issue(row,draft){
   current(row)
   const note=readLetter(letterFile(draft))
   if(find(note.id)||removed?.row.thread?.some(x=>x.letter.id===note.id))throw Error('来信编号已使用。')
   if(note.kind==='请补证'&&row.thread?.some(waiting))throw Error('已有待回复的请求，请重下载原信或先结束等待。')
   const thread=checkedThread([...(row.thread||[]),{letter:note,reply:null,closed:false}],new Set())
   row.thread=thread
   if(note.kind==='请补证')row.phase='待补证'
  },
  closeRequest(row,id){
   current(row)
   const part=row.thread?.find(x=>x.letter.id===id)
   if(!part||!waiting(part))throw Error('该请求已结束。')
   part.closed=true
   if(row.phase==='待补证')row.phase='待整理'
  },
  checkLetter(raw){
   const note=readLetter(raw)
   const hit=find(note.id)
   if(!hit)throw Error('当前清单没有这封信，请先恢复写信后的备份。')
   if(letterFile(note)!==letterFile(hit.part.letter))throw Error('来信编号相同，但类型或文字不同。请从原记录重新下载。')
   if(hit.part.closed||hit.part.reply)throw Error('这封信已结束等待或已有补证，请勿再次交出。')
   return {id:note.id,kind:note.kind}
  },
  accept(raw){
   const answer=readReply(raw)
   const hit=find(answer.id)
   if(!hit)throw Error('找不到对应来信，请先恢复发出这封信后的整理备份。')
   const {row,part}=hit
   if(part.reply){
    if(part.reply.text===answer.text&&part.reply.source===answer.source)return {row,id:answer.id,repeated:true}
    throw Error('同一封信已有不同补证，未覆盖。需要补充时请另开一封。')
   }
   if(!waiting(part))throw Error('这封信已结束等待或仅说明进度。')
   part.reply=answer
   row.phase='待整理'
   return {row,id:answer.id,repeated:false}
  },
  entries(q='',phase='',kind=''){
   const words=q.trim().toUpperCase().split(/\s+/)
   const groups=kind==='variants'?variants():null
   // An exact letter number must locate its own record even if quoted in another memo.
   const letter=/^[a-f0-9]{32}$/i.test(q.trim())?find(q.trim().toLowerCase()):null
   return [...rows.values()].filter(row=>{
    if(letter&&letter.row!==row)return false
    if(phase&&row.phase!==phase)return false
    const custom=suggestion(row.task)
    if(groups){
     if(!groups.has(row.task))return false
    }else if(kind==='waiting'){
     if(!row.thread?.some(waiting))return false
    }else if(kind==='linked'||kind==='unlinked'){
     if(!custom||Boolean(row.related)!==(kind==='linked'))return false
    }else if(kind&&kind!==(custom?'new':'listed'))return false
    const titles=custom?['自拟',row.place,row.topic]:tasks[row.task].slice(0,2)
    if(row.related)titles.push(row.related,...tasks[row.related].slice(0,2))
    const letters=(row.thread||[]).flatMap(x=>[x.letter.id,x.letter.message,x.reply?.text,x.reply?.source])
    const data=[row.task,...letters,...titles,row.text,row.source,row.memo].join(' ').toUpperCase()
    return words.every(w=>data.includes(w))
   }).sort((a,b)=>a.task.localeCompare(b.task))
  },
  remove(row){
   const id=key(row)
   if(!rows.has(id))return
   removed={id,row:rows.get(id),index:[...rows.keys()].indexOf(id)}
   rows.delete(id)
  },
  undo(){
   if(!removed)return false
   const entries=[...rows]
   entries.splice(removed.index,0,[removed.id,removed.row])
   rows.clear()
   for(const [id,row] of entries)rows.set(id,row)
   removed=null
   return true
  },
  clear(){rows.clear();removed=null},
  backup(){
   if(!rows.size)throw Error('清单为空。')
   const ids=new Set()
   const items=[...rows.values()].map(({phase,memo,related,thread,...note})=>{
    const item=entry(readyNote(note,tasks),phase,memo,related)
    if(thread)item.thread=checkedThread(thread,ids)
    return item
   })
   const raw=JSON.stringify({format,items},null,2)
   if(new TextEncoder().encode(raw).length>deskBytes)throw Error('清单过大，请缩短整理备注。')
   return raw
  },
  matches(raw){
   const other=desk39()
   other.restore(raw)
   return this.backup()===other.backup()
  },
  restore(raw){
   if(rows.size)throw Error('请先备份并清空当前清单，或在新标签页中恢复。')
   if(typeof raw!=='string'||raw.length>deskBytes)throw Error('备份文件过大。')
   let obj
   try{obj=JSON.parse(raw)}catch{throw Error('无法读取整理台备份。')}
   if(![format,...legacy].includes(obj?.format)||!Array.isArray(obj.items)||!obj.items.length||obj.items.length>limit)throw Error('请选择整理台导出的备份。')
   const parsed=new Map(),ids=new Set()
   for(const item of obj.items){
    const row=readyNote(item,tasks)
    if(parsed.has(key(row)))throw Error('备份包含重复记录。')
    const record=entry(row,item.phase,item.memo,item.related)
    if(Object.hasOwn(item,'thread')){
     if(obj.format!==format)throw Error('旧版备份不能包含回信记录。')
     record.thread=checkedThread(item.thread,ids)
     if(record.thread.some(waiting)&&record.phase!=='待补证')throw Error('等待补证的进度与来信不符。')
    }
    parsed.set(key(row),record)
   }
   removed=null
   for(const [id,row] of parsed)rows.set(id,row)
  }
 }
}
