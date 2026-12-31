// Offline, untrusted correspondence. IDs route replies, they do not identify a person.
const messageFormat='ymy39-letter-1',replyFormat='ymy39-reply-1'
export const letterLimit=16384
function check(ok,message='回信文件格式不符。'){
 if(!ok)throw Error(message)
}
function shape(item,keys){
 check(item&&typeof item==='object'&&!Array.isArray(item)&&Object.keys(item).length===keys.length&&keys.every(k=>Object.hasOwn(item,k)))
}
function clean(value,max,required=true){
 check(typeof value==='string'&&value.length<=max&&!/[\uD800-\uDFFF]/u.test(value)&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value),'文字超长或包含无效字符。')
 check(!required||value.trim(),'请先填写文字。')
 return value.trim()
}
function parse(raw,format,hint){
 check(typeof raw==='string'&&raw.length<=letterLimit,'请选择 16 KiB 以内的单份回信文件。')
 let data
 try{data=JSON.parse(raw.replace(/^\ufeff/,''))}catch{throw Error(hint)}
 check(data?.format===format,hint)
 return data
}
function id(value){
 check(typeof value==='string'&&/^[0-9a-f]{32}$/.test(value),'回信编号格式不符。')
 return value
}
function letter(value){
 shape(value,['format','id','kind','message'])
 check(value.format===messageFormat&&['请补证','进度说明'].includes(value.kind))
 return {format:messageFormat,id:id(value.id),kind:value.kind,message:clean(value.message,400)}
}
function reply(value){
 shape(value,['format','id','text','source'])
 check(value.format===replyFormat&&typeof value.source==='string'&&!/[\r\n\t\u2028\u2029]/.test(value.source))
 return {format:replyFormat,id:id(value.id),text:clean(value.text,1000),source:clean(value.source,240,false)}
}
export function newLetter(kind,message){
 const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
 return letter({format:messageFormat,id:token,kind,message})
}
export function letterFile(item){
 return JSON.stringify(letter(item),null,2)
}
export function readLetter(raw){
 return letter(parse(raw,messageFormat,'请选择主持人发来的单份“共研来信” JSON。'))
}
export function replyFile(item,text,source){
 check(letter(item).kind==='请补证','这封信仅说明进度。')
 return JSON.stringify(reply({format:replyFormat,id:item.id,text,source}),null,2)
}
export function readReply(raw){
 return reply(parse(raw,replyFormat,'请选择参与者导出的单份“共研补证” JSON。'))
}
export const waiting=item=>item.letter.kind==='请补证'&&!item.reply&&!item.closed
export function checkedThread(items,ids){
 check(Array.isArray(items)&&items.length<=8,'每条记录最多保存 8 封来信。')
 let open=false
 return items.map(item=>{
  shape(item,['letter','reply','closed'])
  const note=letter(item.letter)
  check(!ids.has(note.id),'来信编号重复，无法确定对应记录。')
  ids.add(note.id)
  const answer=item.reply===null?null:reply(item.reply)
  check(typeof item.closed==='boolean'&&!(item.closed&&answer))
  if(note.kind==='进度说明')check(!item.closed&&!answer)
  if(answer)check(answer.id===note.id,'补证与原信编号不符。')
  const next={letter:note,reply:answer,closed:item.closed}
  if(waiting(next)){check(!open,'存在多份待回复请求。');open=true}
  return next
 })
}
