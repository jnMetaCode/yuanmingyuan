// Read a bounded header before asking the browser to allocate a decoded image.
export function dimensions39(bytes){
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const str=(i,n)=>String.fromCharCode(...bytes.subarray(i,i+n))
 const le24=i=>d.getUint16(i,true)+(bytes[i+2]<<16)
 if(bytes.length<30)return
 if(d.getUint32(0)===0x89504e47&&d.getUint32(4)===0x0d0a1a0a&&str(12,4)==='IHDR')
  return [d.getUint32(16),d.getUint32(20)]
 if(str(0,4)==='RIFF'&&str(8,4)==='WEBP'){
  if(str(12,4)==='VP8X'&&!(bytes[20]&2))return [1+le24(24),1+le24(27)]
  if(str(12,4)==='VP8 ')return [d.getUint16(26,true)&16383,d.getUint16(28,true)&16383]
  if(str(12,4)==='VP8L'&&bytes[20]===47){
   const n=d.getUint32(21,true)
   return [(n&16383)+1,((n>>>14)&16383)+1]
  }
 }
 if(d.getUint16(0)!==0xffd8)return
 let pos=2
 while(pos+9<bytes.length&&bytes[pos]===255){
  while(bytes[pos]===255)pos++
  if(pos+8>bytes.length)return
  const marker=bytes[pos++],length=d.getUint16(pos)
  if(length<2||marker===0xda||marker===0xd9)return
  if(marker>=192&&marker<=207&&![196,200,204].includes(marker))
   return [d.getUint16(pos+5),d.getUint16(pos+3)]
  pos+=length
 }
}
export async function imageLimit39(file,light){
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))return '请选择 JPG、PNG 或静态 WebP。'
 const mb=light?12:64,mp=light?8:40
 if(file.size>mb*1024**2)return '请选择 '+mb+' MiB 以内的预览图。'
 try{
  const [w,h]=dimensions39(new Uint8Array(await file.slice(0,524288).arrayBuffer()))||[]
  if(!w||!h)return '未能确认图片尺寸，请换用静态预览图。'
  if(w*h>mp*1e6||Math.max(w,h)>16384)return '图像过大，请换用 '+mp*100+' 万像素以内、长边不超过 16384 像素的预览图。'
 }catch{return '读取失败，请重选本机照片。'}
 return ''
}
