import * as T from 'three'
// Only sealed meshes of the island are passed in, after craft/finish.
// Never touch positions, index order, texture coordinates or hit attributes.
const done=new WeakSet()
export function seal34(g){
 if(!g||done.has(g))return 0
 done.add(g)
 let bytes=0
 for(const [k,Type,signed,scale] of [['normal',Int8Array,true,127],['color',Uint16Array,false,65535]]){
  const a=g.getAttribute(k)
  if(!a||a.itemSize!==3||a.isInterleavedBufferAttribute||a.normalized||!(a.array instanceof Float32Array)||a.usage!==T.StaticDrawUsage||g.morphAttributes[k]?.length||a.count<96)continue
  const b=a.array,min=signed?-1:0
  let valid=true
  for(let i=0;i<b.length;i++)if(!(b[i]>=min&&b[i]<=1)){valid=false;break}
  if(!valid)continue
  const t=new Type(b.length)
  for(let i=0;i<t.length;i++)t[i]=Math.round(b[i]*scale)
  g.setAttribute(k,new T.BufferAttribute(t,3,true))
  bytes+=b.byteLength-t.byteLength
 }
 return bytes
}
// Geometry sizes originate in the six local binary sources at bundle time.
// A corrupt, short or oversize stream never becomes a mesh.
export async function inflate34(request,expected){
 if(!request.ok||!request.body||!Number.isSafeInteger(expected)||expected<4||expected>64*1024*1024)throw Error('构件包无法读取')
 const out=new Uint8Array(expected)
 const reader=request.body.pipeThrough(new DecompressionStream('gzip')).getReader()
 let offset=0
 try{
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   if(value.byteLength>expected-offset)throw Error('构件包超出登记长度')
   out.set(value,offset);offset+=value.byteLength
  }
  if(offset!==expected)throw Error('构件包长度不足')
  return out.buffer
 }catch(e){await reader.cancel().catch(()=>{});throw e}
 finally{reader.releaseLock()}
}

