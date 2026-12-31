import {covers39} from './covers39.js'
import {gardens,searchAtlas39} from './mapExplore29.js'
import {by,atId} from './places25.js'
import {nick28,detail28,features39,galleryMode39} from './views28.js'

// Group the three stops on the central axis under one landscape.
const groups=[
 ['西洋楼','hai','da','ying','guan'],
 ['殿宇','main','qin','feng','han'],
 ['水岸','lake','peng','shang'],
 ['花木','lou','xing']
]
const keys=groups.flatMap(([, ...sites])=>sites)
const extra={
 hai:[['池前','near'],['阶上','detail']],
 da:[['铜鹿近景','near'],['侧望水法','detail']],
 guan:[['看宝座','near'],['俯瞰','bird']],
 feng:[['前殿','inside','yuan'],['中殿','inside'],['后殿','inside','jiu']],
 lake:[['西岸','detail'],['绕岛','inlet']],
 xing:[['隔水望轩','bank'],['进殿','inside']],
 shang:[['临水望楼','bank'],['进殿','inside']]
}
const site=k=>['yuan','jiu'].includes(k)?'feng':k
const number=n=>String(n).padStart(2,'0')

export function discover39({openMap,visit,current,prepare,part}){
 const modal=document.getElementById('discover39')
 const find=s=>modal.querySelector(s)
 const list=find('.results39'),filters=find('.filters39'),count=find('[role=status]'),input=find('input')
 const tabs=[...modal.querySelectorAll('[data-page]')]
 let page,filter
 function button(parent,label,click){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=click
  parent.append(b)
  return b
 }
 function card(k){
  const name=by(k).archive.name,here=site(current())===k
  const box=document.createElement('article')
  const b=button(box,'',()=>visit(k,galleryMode39(k)))
  b.dataset.site=k
  b.innerHTML='<img alt="" loading="lazy"><span>'+number(keys.indexOf(k)+1)+(here?' · 当前':'')+'</span><b>'+name+'</b><small>'+(features39[k]?.title||nick28[k])+'</small>'
  b.firstChild.src=covers39[k]
  if(here)b.setAttribute('aria-current','location')
  const tools=document.createElement('div')
  for(const [label,mode,key=k] of extra[k]||[[detail28[k],'detail'],['进殿','inside']]){
   const item=button(tools,label,()=>visit(key,mode))
   item.setAttribute('aria-label',name+' · '+label)
  }
  box.append(tools)
  list.append(box)
 }
 // Additional views are part of Jiuzhou, not independent sites.
 function district(water){
  const box=document.createElement('article')
  box.className='district39'
  const pair=document.createElement('div')
  const views=water?[['JQ01','前湖码头'],['JQ04','后湖码头']]:[['JX01','慎德堂'],['JD01','天地一家春']]
  for(const [id,label] of views){
   const b=button(pair,'',()=>part(id))
   b.dataset.part39=id
   b.innerHTML='<img alt="" loading="lazy"><b>'+label+'</b>'
   b.firstChild.src=covers39[id]
  }
  const note=document.createElement('small')
  note.textContent=water?'九州清晏 · 桥岸推演':'九州清晏 · 东西路试排'
  const tools=document.createElement('div')
  const routes=water?[['JB01','南大桥'],['JB15','如意桥'],[0,'看全岛']]:[['JX02','基福堂'],['JD15','大雅斋'],['JD03','泉石自娱']]
  for(const [id,label] of routes)button(tools,label,()=>part(id)).dataset.part39=id
  box.append(pair,note,tools)
  list.append(box)
 }
 function record(row){
  const {e,models}=row
  const model=models[0],direct=page==='album'&&model
  const b=button(list,'',()=>direct?visit(site(model.key),galleryMode39(site(model.key))):openMap(row,input.value))
  b.dataset.entry=atId(e)
  const id=page==='album'?number(e.leaf):gardens[e.garden]
  const tag=direct?'进模型':model?'模型图位':e.point?'看图位':'仅图档'
  b.innerHTML='<small>'+id+'</small><b></b><span>'+tag+'</span>'
  b.querySelector('b').textContent=e.name
  if(model)b.className='modeled39'
 }
 function draw(){
  list.replaceChildren()
  list.scrollTop=0
  const models=page==='models',album=page==='album'
  list.className='results39 '+(models?'cards39':'records39')
  input.hidden=page!=='all'
  filters.hidden=album
  Array.from(filters.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(filter===i)))
  if(models){
   const districtOnly=filter===groups.length+1
   const scenes=districtOnly?['feng']:filter?groups[filter-1].slice(1):keys
   count.textContent=districtOnly?'九州清晏 · 三路与码头分期推演':scenes.length+' 景可游 · 模型为复原推演'
   scenes.forEach(card)
   if(!filter||districtOnly){district(false);district(true)}
   return
  }
  const rows=searchAtlas39(input.value).filter(({e})=>album?e.leaf:!filter||e.garden===filter-1)
  if(album)rows.sort((a,b)=>a.e.leaf-b.e.leaf)
  // Some modeled stops (福海, 观水法) have no separate atlas point.
  const modeled=rows.filter(row=>row.models.length).length
  const mapped=rows.filter(row=>!row.models.length&&row.e.point).length
  count.textContent=album?'按图册顺序 · '+modeled+' 景可进模型，其余图位待核':
   rows.length?rows.length+' 条 · '+modeled+' 景有模型 · '+mapped+' 处图位待核 · '+(rows.length-modeled-mapped)+' 条仅图档':'没有匹配的景点，请更换园区或关键词'
  rows.forEach(record)
 }
 function choose(next){
  page=next;filter=0;input.value=''
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.page===page)))
  filters.replaceChildren()
  const labels=page==='models'?[...groups.map(g=>g[0]),'九州']:gardens
  if(page!=='album')['全部',...labels].forEach((label,i)=>button(filters,label,()=>{filter=i;draw()}))
  draw()
 }
 tabs.forEach(b=>b.onclick=()=>choose(b.dataset.page))
 input.oninput=draw
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)list.firstElementChild?.click()}
 find('.exit39').onclick=()=>modal.close()
 find('.atlas39').onclick=()=>openMap()
 modal.onclose=()=>{if(!modal.open)list.replaceChildren()}
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 return (page='models')=>{
  prepare()
  choose(page)
  modal.showModal()
  find('[aria-pressed=true]').focus()
 }
}
