import {letterLimit,readLetter,readReply,replyFile} from './letters39.js'

// A reply is its own file. Never merge it into the participant's notebook.
export function correspondence39(get,download,update){
 const panel=get('[data-letter-panel]')
 panel.innerHTML='<strong tabindex="-1" data-letter-title></strong><p data-letter-text></p>'+
 '<div data-answer-fields><button type="button" data-answer-restore>恢复补证</button>'+
 '<p>重开页面后，先读入原信，再选择之前导出的补证 JSON 继续写。</p><label>补充观察或依据<textarea rows="4" maxlength="1000" data-answer-body></textarea></label>'+
 '<label>公开出处 · 选填<input data-answer-source maxlength="240"></label>'+
 '<p>只导出本次补证、出处和来信编号。勿填个人信息。补证不在草稿备份内，请单独下载。</p>'+
 '<button type="button" data-answer-save>导出补证</button> <button type="button" data-answer-check>核对补证</button></div>'+
 '<p data-answer-state role="status"></p><button type="button" data-answer-close>关闭来信</button>'
 const body=get('[data-answer-body]'),source=get('[data-answer-source]'),state=get('[data-answer-state]')
 let note=null,verified=''
 const dirty=()=>!!note&&!!(body.value.trim()||source.value.trim())&&
  (!verified||JSON.stringify([body.value.trim(),source.value.trim()])!==verified)
 const file=()=>replyFile(note,body.value,source.value)
 const show=()=>{panel.hidden=false;get('[data-letter-title]').focus?.()}
 function changed(){
  state.textContent=dirty()?'补证尚未单独核对。':''
  update()
 }
 body.oninput=source.oninput=changed
 get('[data-answer-close]').onclick=()=>{
  if(dirty()&&!confirm('补证文字没有核对过，确认清除并关闭？'))return
  note=null;verified='';panel.hidden=true;source.value=body.value=state.textContent='';update()
 }
 get('[data-answer-save]').onclick=()=>{
  try{
   download(file(),'共研补证-'+note.id+'.json','application/json')
   state.textContent='已请求下载。请点“核对补证”选择刚保存的文件，确认后手动交给主持人。'
  }catch(e){state.textContent=e.message}
 }
 return {
  dirty,show,
  async read(fileItem,action,current){
   if(!/\.json$/i.test(fileItem.name)||fileItem.size>letterLimit)throw Error('请选择 16 KiB 以内的单份来信或补证 JSON。')
   const raw=new TextDecoder('utf-8',{fatal:true}).decode(await fileItem.arrayBuffer())
   if(!current())return
   if(action==='restore'||action==='check'){
    const answer=readReply(raw)
    if(!note||note.kind!=='请补证'||answer.id!==note.id)
     throw Error('来信编号不同或无需补证。请先打开对应的补证请求。')
    const same=answer.text===body.value.trim()&&answer.source===source.value.trim()
    if(action==='restore'){
     if(!same&&(body.value||source.value))throw Error('本页已有其他补证文字，未覆盖。请先另存或在新页面恢复。')
     body.value=answer.text;source.value=answer.source
     state.textContent='已从文件恢复，未发送。修改后请重新导出并核对。'
    }else{
     if(!same)throw Error('补证内容不同，未覆盖。需要继续写旧稿时请用“恢复补证”。')
     state.textContent='核对通过。请只把这份补证 JSON 交给主持人。'
    }
    verified=JSON.stringify([answer.text,answer.source])
    update();return
   }
   const incoming=readLetter(raw)
   if(note&&JSON.stringify(note)===JSON.stringify(incoming)){show();return}
   if(note?.id===incoming.id)throw Error('同一编号的来信内容不同，请先向主持人确认。原信与补证已保留。')
   if(dirty())throw Error('当前补证尚未核对。请先导出并核对，或关闭来信后再打开另一封。')
   note=incoming;verified=''
   source.value=body.value=''
   get('[data-letter-title]').textContent='主持人来信 · '+note.kind+' · '+note.id.slice(0,8)
   get('[data-letter-text]').textContent=note.message
   get('[data-answer-fields]').hidden=note.kind!=='请补证'
   state.textContent='请先向主持人核对来信来源。编号只用于整理，不代表身份或正式采纳。'
   show();update()
  }
 }
}
