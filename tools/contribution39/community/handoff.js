// Custom suggestions also carry a user-entered topic and optional place. This module
// neither reads identity/storage nor creates requests, receipts or permissions.
const heading='重返圆明园 · 第 39 版 · 体验反馈'
const status='本机文字记录，未提交、未审核'
const format='ymy39-notes-1'
export const maxBytes=6*1024*1024
function plain(value,max){
 if(typeof value!=='string'||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value))throw Error('文字包含无效字符或超出长度。')
 return value.trim()
}
// NEW identifiers are local draft handles only. They never identify a server task.
export const suggestion=id=>typeof id==='string'&&/^NEW-[0-9a-f]{16}$/.test(id)
export const customLimit=100
const customHeader='自拟问题 · 待核对目录'
function field(value,max){
 if(typeof value!=='string'||/[\r\n\t\u2028\u2029]/.test(value))throw Error('题目、地点和出处须为单行文字。')
 return plain(value,max)
}
export function normalizeNote(row,tasks){
 const id=row?.task,custom=suggestion(id)
 if(!custom&&(typeof id!=='string'||!Object.hasOwn(tasks,id)||tasks[id][2]))throw Error('任务未知或暂停收集。')
 const text=plain(row.text,1500)
 if(typeof row.source!=='string'||/[\r\n]/.test(row.source))throw Error('出处必须为单行文字。')
 const source=plain(row.source,240)
 if(custom){
  const topic=field(row.topic,80),place=field(row.place,60)
  if(!topic&&!place&&!text&&!source)throw Error('没有可恢复的文字。')
  return {task:id,topic,place,text,source}
 }
 if(row.topic!==undefined||row.place!==undefined)throw Error('目录任务不能更改题目或地点。')
 if(!text&&!source)throw Error('没有可恢复的文字。')
 return {task:id,text,source}
}
export function readyNote(row,tasks){
 const r=normalizeNote(row,tasks)
 if(suggestion(r.task)){
  if(!r.topic)throw Error('请为自拟问题填写题目。')
  if(/HY-F[123](?!\d)|[马馬猪豬兔]首/i.test((r.topic+'|'+r.place).normalize('NFKC').replace(/\s/g,'')))
   throw Error('马、猪、兔首暂停收集，请选择其他问题。')
 }
 if(!r.text)throw Error('请先写下观察内容。')
 return r
}
const title=(id,tasks)=>id+'　'+tasks[id].slice(0,2).join(' · ')
export function noteText(row,tasks){
 const {task,text,source,topic,place}=readyNote(row,tasks)
 const extra=suggestion(task)?[task+'　'+customHeader,'题目　'+topic,'地点　'+place]:[title(task,tasks)]
 return [heading,status,...extra,'','观察与疑问',text,'','公开出处',source||'未提供'].join('\n')
}
export function saveNotes(rows,tasks){
 if(!rows.length||rows.length>519+customLimit)throw Error('草稿数量不符。')
 const notes=rows.map(r=>normalizeNote(r,tasks))
 if(notes.filter(r=>suggestion(r.task)).length>customLimit)throw Error('自拟草稿数量过多。')
 if(new Set(notes.map(r=>r.task)).size!==notes.length)throw Error('同一任务只能备份一份草稿。')
 return JSON.stringify({format,version:39,notes},null,2)
}
export function readNotes(raw,tasks){
 if(typeof raw!=='string'||raw.length>maxBytes)throw Error('文件过大或格式错误。')
 const data=raw.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').trimEnd()
 if(data.startsWith(heading+'\n')){
  const lines=data.split('\n'),task=lines[2]?.split('　')[0]
  const custom=suggestion(task),start=custom?5:3
  const valid=custom?lines[2]===task+'　'+customHeader&&lines[3]?.startsWith('题目　')&&lines[4]?.startsWith('地点　'):
   Object.hasOwn(tasks,task)&&lines[2]===title(task,tasks)
  if(lines[1]!==status||!valid||lines[start]!==''||lines[start+1]!=='观察与疑问'||lines.length<start+6||lines.at(-3)!==''||lines.at(-2)!=='公开出处')
   throw Error('反馈格式或任务题名不符，请选用原始导出文件。')
  const meta=custom?{topic:lines[3].slice(3),place:lines[4].slice(3)}:{}
  return [readyNote({task,...meta,text:lines.slice(start+2,-3).join('\n'),source:lines.at(-1)==='未提供'?'':lines.at(-1)},tasks)]
 }
 let obj
 try{obj=JSON.parse(data)}catch{throw Error('请选择任务页导出的 TXT 或草稿备份 JSON。')}
 if(obj?.format==='ymy39-letter-1')throw Error('这是主持人来信，请用“读主持人来信”打开。')
 if(obj?.format==='ymy39-reply-1')throw Error('这是补证文件。主持人请在整理台选择“导入补证”，参与者请在原信下核对补证。')
 if(obj?.format==='ymy39-selected-1')throw Error('这是交接单，请在“共研整理”中选择“导入交接单”。恢复个人草稿请选择“备份全部”生成的 JSON。')
 if(['ymy39-private-desk-1','ymy39-private-desk-2','ymy39-private-desk-3'].includes(obj?.format))throw Error('这是主持人的整理备份，请回到“共研整理”中恢复。')
 if(obj?.version===39&&obj.revision)throw Error('石雕修订草稿请回到对应石雕的“读入草稿”中打开。')
 if(obj?.format!==format||obj.version!==39||!Array.isArray(obj.notes)||!obj.notes.length||obj.notes.length>519+customLimit)
  throw Error('不是第 39 版共研文字备份。')
 const notes=obj.notes.map(r=>normalizeNote(r,tasks))
 if(notes.filter(r=>suggestion(r.task)).length>customLimit)throw Error('自拟草稿数量过多。')
 if(new Set(notes.map(r=>r.task)).size!==notes.length)throw Error('备份内有重复任务，未读入。')
 return notes
}
export async function loadNotes(file,tasks,backupOnly=false){
 if(!file||file.size>maxBytes||!/[.](txt|json)$/i.test(file.name))throw Error('仅支持 6 MiB 以内的 TXT 或 JSON。')
 let data
 try{data=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())}
 catch{throw Error('请使用 UTF-8 编码的文字记录。')}
 if(backupOnly&&!data.trimStart().startsWith('{'))throw Error('请选择个人草稿备份 JSON。')
 return readNotes(data,tasks)
}
export function importFields(row,tasks){
 if(suggestion(row?.task))throw Error('自拟问题还没有正式任务编号，请先交给主持人整理。')
 const {task,text,source}=normalizeNote(row,tasks)
 if(Array.from(text).length<8||text.length>700)throw Error('提交表单需要 8 至 700 字，请先在任务页编辑后重新导出。')
 return {task,body:text,source}
}
