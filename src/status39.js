// This panel belongs to the current view only. A late response from the
// previous wing must not replace the active wing's retry action.
export function status39(get){
 const panel=get('modelState39'),meter=get('modelRead39'),summary=get('modelInfo39')
 const retry=get('modelRetry39'),guide=get('modelGuide39'),note=get('modelNote39')
 const size=n=>(n/1048576).toFixed(1)
 let last
 return function show(w,key,initial){
  const active=w&&!w.g&&(w.failed||w.wait&&w.packet)
  if(!active){
   if(last){last=null;panel.hidden=true;retry.onclick=null}
   return
  }
  if(last===active&&panel.dataset.key===key&&panel.dataset.where===(initial?'start':'walk'))return
  last=active
  panel.hidden=false;panel.dataset.key=key;panel.dataset.where=initial?'start':'walk'
  if(initial&&panel.parentElement!==get('modelSlot39'))get('modelSlot39').append(panel)
  if(!initial&&panel.parentElement!==get('walkSlot39'))get('walkSlot39').append(panel)
  guide.href=get('lightGuide39').href
  guide.hash=key
  meter.hidden=summary.hidden=!!w.failed
  retry.hidden=guide.hidden=!w.failed
  if(w.failed){
   note.textContent=w.failed.canRetry===undefined?'没有完成这一景的绘制。':w.failed.message+'。'
   retry.disabled=false
   retry.onclick=()=>{
    if(retry.disabled)return
    retry.disabled=true
    const resume=w.resume
    w.failed=w.packet=w.resume=null
    w.reload=true
    show(null)
    resume()
   }
  }else{
   const {value,total,retried}=w.packet
   meter.max=total;meter.value=value
   summary.textContent='模型包读取　'+size(value)+' / '+size(total)+' MiB'
   note.textContent=value===total?'正在核对模型并准备画面':retried?'已重新请求中断的模型包':''
  }
 }
}
