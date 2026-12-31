// Offline handover only. No network, persistent attachment storage or original file name.
const formats={'image/jpeg':'jpg','image/png':'png','application/pdf':'pdf'}
export function fileIssue(file){
 if(!Object.hasOwn(formats,file.type))return '只支持 JPG、PNG 和 PDF，请换一个文件。'
 if(!file.size)return '文件是空的，请重新选择。'
 if(file.size>12*1024*1024)return '文件超过 12 MB，请缩小后再选。'
 return ''
}
// Two flat entries with fixed names, UTF-8 and no compression (ZIP method 0).
export async function materialZip(file,text,card=''){
 const encode=s=>new TextEncoder().encode(s)
 const entries=[[encode('资料说明.txt'),encode('\ufeff'+text)]]
 if(file){
 const issue=fileIssue(file)
 if(issue)throw Error(issue)
 const raw=new Uint8Array(await file.arrayBuffer()),ext=formats[file.type]
 const header={jpg:[255,216,255],png:[137,80,78,71,13,10,26,10],pdf:[37,80,68,70,45]}[ext]
 if(raw.length<16||raw.length!==file.size||!header.every((v,i)=>v===raw[i]))throw Error('文件内容与格式不符，请重新选择原图或 PDF。')
 entries.push([encode('附件.'+ext),raw])
 }
 if(card)entries.push([encode('提交人信息（请勿公开）.txt'),encode('\ufeff'+card)])
 const table=Uint32Array.from({length:256},(_,v)=>{
  for(let i=0;i<8;i++)v=(v>>>1)^(v&1?0xedb88320:0)
  return v
 })
 function fields(...items){
  const bytes=new Uint8Array(items.reduce((s,[n])=>s+n,0))
  let offset=0
  for(const [n,v] of items)for(let i=0;i<n;i++)bytes[offset++]=v>>>(i*8)
  return bytes
 }
 const local=[],directory=[]
 let offset=0
 for(const [name,data] of entries){
  let crc=0xffffffff
  for(const byte of data)crc=(crc>>>8)^table[(crc^byte)&255]
  const shared=[[2,20],[2,2048],[2,0],[2,0],[2,33],[4,~crc],[4,data.length],[4,data.length],[2,name.length],[2,0]]
  const start=fields([4,0x04034b50],...shared)
  local.push(start,name,data)
  directory.push(fields([4,0x02014b50],[2,20],...shared,[2,0],[2,0],[2,0],[4,0],[4,offset]),name)
  offset+=start.length+name.length+data.length
 }
 const end=fields([4,0x06054b50],[4,0],[2,entries.length],[2,entries.length],[4,directory.reduce((s,x)=>s+x.length,0)],[4,offset],[2,0])
 return new Blob([...local,...directory,end],{type:'application/zip'})
}

export function materialPicker(get){
 const input=get('[data-material]'),zone=get('[data-drop]'),remove=get('[data-remove]'),fileInfo=get('[data-file-info]')
 const consent=get('[data-consent]'),save=get('[data-save]'),ack=get('[data-ack]'),source=get('[data-source-label]')
 let selected=null,epoch=0,invalid=false
 const person=get('[data-person]'),name=get('[data-person-name]'),contact=get('[data-person-contact]')
 const hasCard=()=>!!(name.value.trim()||contact.value.trim())
 function label(){
  save.textContent=hasCard()?(selected?'保存资料包（含附件和联系卡）':'保存资料包（含联系卡）'):selected?'保存资料包（含附件）':'保存文字记录'
 }
 person.oninput=e=>{
  e.stopPropagation();epoch++;save.disabled=invalid
  label();get('output').textContent=''
 }
 function cardText(){
  const v=contact.value.trim()
  if(v&&!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(v)&&!/^\+?[0-9]{7,15}$/.test(v.replace(/[ ()-]/g,''))){
   person.open=true;contact.focus()
   throw Error('请填写邮箱或手机号，也可以留空。')
  }
  return hasCard()?['仅供主持人联系，请勿转发或公开',name.value.trim()&&'姓名或昵称　'+name.value.trim(),v&&'联系方式　'+v].filter(Boolean).join('\n'):''
 }
 function reset(clearPerson=true){
  if(clearPerson){person.open=false;name.value=contact.value=''}
  epoch++;selected=null;invalid=false;input.value='';consent.checked=false
  fileInfo.textContent='';remove.hidden=ack.hidden=true;save.disabled=false
  label();source.textContent='出处（选填）'
  get('[data-choose]').textContent='选择照片或 PDF'
  get('textarea').placeholder='例如，照片中可以看到台阶边缘的纹饰。'
  get('output').textContent=''
 }
 function select(files){
  const file=files[0]
  if(!file)return
  const issue=files.length!==1?'一次只选一个文件。':fileIssue(file)
  reset(false)
  remove.hidden=false
  fileInfo.textContent=issue||file.name+' · '+(file.size<1024?file.size+' B':file.size<1048576?Math.ceil(file.size/1024)+' KB':(file.size/1048576).toFixed(2)+' MB')
  get('[data-choose]').textContent='重新选择'
  if(issue){invalid=true;save.disabled=true;return}
  selected=file;ack.hidden=false
  get('textarea').placeholder='请用 8 至 700 字说明资料里能看出什么。'
  label();source.textContent='资料出处（至少 4 字）'
 }
 zone.ondragover=e=>{e.preventDefault();zone.classList.add('over39')}
 zone.ondragleave=()=>zone.classList.remove('over39')
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over39');select(e.dataTransfer.files)}
 input.oninput=e=>e.stopPropagation()
 input.onchange=()=>select(input.files)
 remove.onclick=()=>{reset(false);input.focus()}
 consent.oninput=e=>{e.stopPropagation();get('output').textContent=''}
 return {reset,async pack(text,source,record,saveZip){
  if(invalid)throw Error('请更换或移除附件。')
  const card=cardText()
  if(!selected&&!card)return
  if(selected){
  if([...text.trim()].length<8||[...text.trim()].length>700)throw Error('附资料时请用 8 至 700 字说明发现。')
  if([...source.trim()].length<4)throw Error('请填写资料出处，至少 4 字，例如“本人拍摄”。')
  if(!consent.checked)throw Error('保存前，请确认你有权提供这份资料。')
  }
  const id=++epoch
  save.disabled=true
  try{
   const data=await materialZip(selected,record,card)
   if(epoch===id&&(!selected||consent.checked))saveZip(data)
  }catch(err){if(epoch===id)throw err}
  finally{if(epoch===id)save.disabled=false}
 },get active(){return !!selected||invalid||hasCard()}}
}
