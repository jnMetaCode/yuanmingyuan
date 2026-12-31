import {design,designOf} from './design38.js'
import {designGate39,designLimit39} from './rubric.js'
import {stops,by} from './places25.js'
import {inspect39} from './lens39.js'
import {imageLimit39} from './localImage39.js'

const scenes=design.map(d=>stops.find(s=>s.site===d.name))
export function compare39({show,close,jump,selected,light,openProof}){
 const offline=location.protocol==='file:'?document.getElementById('private39'):null
 const photos=offline?JSON.parse(offline.textContent):{}
 const drawer=document.getElementById('drawer')
 let release=()=>{}
 function open(site,changed=false,initial=0){
  release()
  const s=scenes.find(t=>t.site===site)??scenes[0]
  const box=document.createElement('article')
  box.className='compare39';box.dataset.key=s.key
  box.innerHTML=`<small>重返圆明园　 /　 古今对照</small>
   <h1></h1><div class="picker39"><button aria-label="上一景">‹</button><select aria-label="十三景"></select><button aria-label="下一景">›</button></div>
   <div class="pair39"><button>复原推演</button><button>图证对照</button></div>
   ${s.key==='hai'||s.key==='da'?'<button data-hydro>蓄水楼与喷泉 · 水路和门址</button>':''}
   <div class="sources39" hidden></div>
   <figure><img alt="" hidden><figcaption></figcaption></figure>
   <button data-lens hidden>全屏对照 · 滑动与叠看</button>
   <p role="status"></p>
   <div class="row39"><button data-local>选择本机照片</button><button data-clear hidden>移除</button></div>
   <input type="file" accept="image/jpeg,image/png,image/webp" hidden>
   <p class="grade39"></p><p class="limit39"></p>
   <div class="row39"><button data-proof>查依据与补证</button><button data-back>返回漫游</button></div>`
  const el=q=>box.querySelector(q)
  el('h1').textContent=s.site
  if(s.key==='yuan')el('small').textContent='九州清晏　 /　 当前镜头 · '+selected().name
  const select=el('select'),pic=el('img'),caption=el('figcaption'),note=el('[role=status]'),file=el('input')
  const [prev,next]=box.querySelectorAll('.picker39 button'),[old,now]=box.querySelectorAll('.pair39 button')
  const d=designOf(s.site)
  el('.grade39').textContent='设计 '+d+' 分 · '+(designGate39(d)?'通过':'未通过')+'（须大于 '+designLimit39+'）　图证 '+s.score.score+' 分'
  el('.limit39').textContent=design.find(t=>t.name===s.site).note+' 设计为内部自评。图证分反映依据覆盖程度，不能换算成复原准确率。'
  for(const [i,t] of scenes.entries())select.add(new Option(String(i+1).padStart(2,'0')+'　'+t.site,t.key,false,t===s))
  function move(i){
   const dest=scenes[(i+scenes.length)%scenes.length]
   release();jump(by(dest.key));open(dest.site,true)
   drawer.querySelector('.picker39 select')?.focus({preventScroll:true})
  }
  prev.onclick=()=>move(select.selectedIndex-1);next.onclick=()=>move(select.selectedIndex+1)
  select.onchange=()=>move(select.selectedIndex)
  let url='',closed=false,generation=0,exitLens=null
  const lens=el('[data-lens]')
  lens.onclick=()=>{
   if(pic.hidden||!pic.naturalWidth)return
   if(document.body.classList.contains('compareWaiting39')){note.textContent='正在载入对应景点，请稍后再试。';return}
   exitLens=inspect39(pic,(s.key==='yuan'?selected().name:s.site)+' · '+(url?'自选图，地点待核':stock.kind+' '+stock.id))
  }
  pic.onload=()=>{lens.disabled=false}
  const entries=photos[s.key]||[],sources=el('.sources39')
  let stock=entries[initial]
  for(const [index,entry] of entries.entries()){
   const b=document.createElement('button')
   b.textContent=entry.kind+' · '+entry.id
   b.onclick=()=>{
    // Three halls share the same site. A section of the rear hall does not describe the front one.
    if(s.key==='yuan'){
     const hall=entry.hall==='jiu'?'jiu':'yuan'
     if(selected()?.key!==hall){
      release();jump(by(hall));open(s.site,true,index)
      drawer.querySelectorAll('.sources39 button')[index]?.focus({preventScroll:true})
      return
     }
    }
    stock=entry;mode(true)
   }
   sources.append(b)
  }
  function mode(real){
   box.classList.toggle('compact39',!real)
   drawer.scrollTop=0
   old.setAttribute('aria-pressed',String(!real));now.setAttribute('aria-pressed',String(real))
   sources.hidden=!real||!!url||entries.length<2
   Array.from(sources.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(entries[i]===stock)))
   const src=real&&(url||stock?.src)
   lens.hidden=pic.hidden=!src;pic.classList.remove('large39')
   if(src){lens.disabled=pic.getAttribute('src')!==src||!pic.naturalWidth;pic.alt=s.site+' · '+(url?'自选照片':stock.id);pic.src=src}
   else pic.removeAttribute('src')
   caption.textContent=!real?'当前漫游画面为复原推演。关闭面板可在原位查看全景。':
    url?'本机自选 · 拍摄地点和年代待核':stock?stock.kind+' · '+stock.id+' · '+stock.note:'选择同一地点、朝向相近的照片，再用全屏对照查看差异。照片只在本机显示，不会上传或写入反馈。'
   note.textContent=real&&src?(stock&&!url&&stock.kind==='文献'?'仅供核读记载，点图可放大。':'未做同机位配准。点图可放大，图证不用于推算尺寸。'):'推测生成 · 未核实具体位置'
   el('[data-clear]').hidden=!url
  }
  pic.onclick=()=>pic.classList.toggle('large39')
  pic.onerror=()=>{exitLens?.();lens.hidden=pic.hidden=true;note.textContent='预览失败，请更换图片。'}
  old.onclick=()=>mode(false);now.onclick=()=>mode(true)
  function clear(){
   generation++;file.value='';pic.removeAttribute('src')
   if(url)URL.revokeObjectURL(url)
   url=''
  }
  el('[data-clear]').onclick=()=>{clear();mode(true)}
  el('[data-local]').onclick=()=>file.click()
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return
   const token=++generation,err=await imageLimit39(f,light)
   if(closed||token!==generation)return
   if(err){file.value='';note.textContent=err;return}
   clear();url=URL.createObjectURL(f);mode(true)
  }
  el('[data-proof]').onclick=()=>openProof(s)
  el('[data-back]').onclick=close
  show(box)
  // show() closes the previous drawer and clears its loading flag.
  if(changed){
   document.body.dataset.destination39=selected().name
   document.body.classList.add('compareWaiting39')
   box.dataset.pending39='1'
  }
  const observer=new MutationObserver(()=>{if(drawer.hidden||!box.isConnected)dispose()})
  function dispose(){
   if(closed)return
   closed=true;observer.disconnect();exitLens?.();exitLens=null
   // A file chooser or automation handle can outlive the drawer. Detach it from
   // all callbacks and siblings before releasing the current photograph.
   if(release===dispose)release=()=>{}
   file.onchange=pic.onload=pic.onerror=pic.onclick=select.onchange=null
   for(const b of box.querySelectorAll('button'))b.onclick=null
   clear();file.remove();box.replaceChildren()
  }
  release=dispose
  observer.observe(drawer,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true})
  mode(true)
 }
 return ()=>open(selected()?.site)
}
