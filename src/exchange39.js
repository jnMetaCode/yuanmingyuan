// Explicit handoff files are separate from a participant's private notebook
// and the organizer's annotated archive. None of these grant publication rights.
import tasks from '../tools/contribution39/targets.json' with {type:'json'}
import {readyNote,suggestion,maxBytes} from '../tools/contribution39/community/handoff.js'
const format='ymy39-selected-1'
const limit=100

function rows(items){
 if(!Array.isArray(items)||!items.length||items.length>limit)throw Error('一次请选择 1 至 100 条记录。')
 const result=items.map(item=>readyNote(item,tasks))
 if(new Set(result.map(r=>r.task)).size!==result.length)throw Error('交接单中有重复任务，请重新导出。')
 return result
}
export function share39(items){
 return JSON.stringify({format,items:rows(items)},null,2)
}
export function receive39(raw){
 if(typeof raw!=='string'||raw.length>maxBytes)throw Error('交接单过大。')
 let obj
 try{obj=JSON.parse(raw.replace(/^\ufeff/,''))}catch{throw Error('无法读取交接单。')}
 if(obj?.format!==format||Object.keys(obj).length!==2)throw Error('请选择“导出交接单”生成的文件。个人草稿和整理备份不能作为反馈导入。')
 if(!Array.isArray(obj.items)||obj.items.some(r=>!r||Object.keys(r).some(k=>!['task','text','source'].includes(k)&&!(suggestion(r.task)&&['topic','place'].includes(k)))))
  throw Error('交接单含不支持的字段，未读入。')
 return rows(obj.items)
}
