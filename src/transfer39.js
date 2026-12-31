import {inflate34} from './budget34.js'

// The gzip trailer contains the CRC and uncompressed size. Compare with the
// build after streaming through the browser's decoder, without buffering a
// second copy on phones. This catches stale content, not malicious alteration.
function packetError(reason,canRetry=true){
 const e=new Error(reason)
 e.canRetry=canRetry
 return e
}
async function receive(url,meta,expected,signal,progress,reload,idle,request){
 const controller=new AbortController()
 let timer,expired=false,received=0
 const cancel=()=>controller.abort()
 const watch=()=>{
  clearTimeout(timer)
  timer=setTimeout(()=>{expired=true;cancel()},idle)
 }
 signal.throwIfAborted()
 signal.addEventListener('abort',cancel,{once:true})
 try{
  watch()
  const res=await request(url,{signal:controller.signal,cache:reload?'reload':'default'})
  if(!res.ok){
   const transient=res.status>=500||res.status===408
   throw packetError(res.status===404?'这一版模型文件暂时找不到':'服务器未能提供模型（'+res.status+'）',transient)
  }
  if(!res.body||/text\/html/i.test(res.headers.get('content-type')||''))throw packetError('返回的内容不是模型文件',false)
  const tail=new Uint8Array(8)
  const meter=new TransformStream({
   transform(chunk,out){
    received+=chunk.length
    if(received>meta.bytes)throw packetError('模型文件与当前版本不一致')
    const n=Math.min(8,chunk.length)
    if(n<8)tail.copyWithin(0,n)
    tail.set(chunk.subarray(chunk.length-n),8-n)
    watch()
    progress(received)
    out.enqueue(chunk)
   },
   flush(){
    clearTimeout(timer)
    if(received!==meta.bytes||tail.some((b,i)=>b!==meta.footer[i]))throw packetError('模型文件不完整或版本不一致')
   }
  })
  const body=res.body.pipeThrough(meter,{signal:controller.signal})
  const data=await inflate34({ok:true,body},expected)
  signal.throwIfAborted()
  return data
 }catch(e){
  cancel()
  signal.throwIfAborted()
  if(expired)throw packetError('模型传输长时间没有进展')
  if(e.canRetry!==undefined)throw e
  throw packetError(received?'模型传输中断或无法解压':'暂时无法连接模型资源')
 }finally{
  clearTimeout(timer)
  signal.removeEventListener('abort',cancel)
 }
}
export async function packet39(url,meta,expected,{signal,progress=()=>{},reload=false,idle=25000,request=fetch}){
 if(typeof DecompressionStream!=='function'||typeof TransformStream!=='function')
  throw packetError('当前浏览器不支持模型解压',false)
 for(let attempt=0;attempt<2;attempt++){
  signal.throwIfAborted()
  const report=n=>progress(n,attempt)
  report(0)
  try{return await receive(url,meta,expected,signal,report,reload||attempt>0,idle,request)}
  catch(e){if(signal.aborted||!e.canRetry||attempt||reload)throw e}
 }
}

// One batch per wing. Count only the latest attempt for each file.
export function batch39(files,manifest,notify){
 const received=new Map(files.map(f=>[f,0]))
 const total=files.reduce((sum,f)=>sum+manifest[f].bytes,0)
 const retried=new Set()
 let last=-1
 return (file,n,attempt)=>{
  received.set(file,n)
  if(attempt)retried.add(file)
  const value=[...received.values()].reduce((a,b)=>a+b,0)
  const step=Math.floor(1000*value/total)
  if(step===last&&n!==0)return
  last=step
  notify?.({value,total,retried:retried.size})
 }
}

// A missing decorative texture must not block navigation or the guide.
export function image39(url,timeout=18000){
 return new Promise(resolve=>{
  const im=new Image()
  const timer=setTimeout(()=>finish(null),timeout)
  function finish(result){
   clearTimeout(timer)
   im.onload=im.onerror=null
   if(!result)im.removeAttribute('src')
   resolve(result)
  }
  im.onload=()=>finish(im)
  im.onerror=()=>finish(null)
  im.src=url
 })
}
