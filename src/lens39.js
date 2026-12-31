import {similarity39} from './align39.js'
// The 3D camera stays fixed. Only the local image moves, without resampling the scene.
export function inspect39(pic,title){
 const dialog=document.createElement('dialog')
 dialog.className='lens39'
 dialog.setAttribute('aria-label','图证细看')
 dialog.innerHTML=`<div class="lensSheet39"><div class="lensPaper39"></div></div>
 <div class="lensLine39" aria-hidden="true"></div>
 <header><div><b></b><small>复原推演 · 图证未配准，不可量尺</small></div><button data-align>选点对齐</button><button data-done>返回对照</button></header>
 <aside hidden aria-live="polite"><span></span><button data-undo>退一步</button></aside>
 <footer><div><button data-wipe aria-pressed="true">划分</button><button data-mix aria-pressed="false">叠看</button>
 <label><span>分界</span><input type="range" min="0" max="100" value="50"></label></div>
 <div><button data-less aria-label="缩小图证">−</button><output></output><button data-more aria-label="放大图证">＋</button>
 <button data-reset>复位</button><small>拖动图证或用方向键微调</small></div></footer>`
 const el=q=>dialog.querySelector(q)
 const paper=el('.lensPaper39'),sheet=el('.lensSheet39'),line=el('.lensLine39'),bar=el('input')
 const parent=pic.parentNode,after=pic.nextSibling
 const wipe=el('[data-wipe]'),mix=el('[data-mix]')
 el('b').textContent=title
 let x=0,y=0,z=1,split=true,drag=null
 const clamp=(v,a,b)=>Math.min(Math.max(v,a),b)
 const align=el('[data-align]'),help=el('aside'),hint=el('aside span'),undo=el('[data-undo]')
 let points=null,angle=0,preview=null
 function reset(){
  x=y=angle=0;z=1;drag=null;points=preview=null
  help.hidden=true;align.textContent='选点对齐'
  dialog.classList.remove('picking39')
  dialog.querySelectorAll('.mark39').forEach(n=>n.remove())
  bar.value='50';paint()
 }
 function marker([left,top],label){
  const dot=document.createElement('i')
  dot.className='mark39';dot.style.left=left+'px';dot.style.top=top+'px'
  dot.textContent=label;dialog.append(dot)
 }
 function ask(){
  split=false;bar.value=points.length%2?'0':'100'
  help.hidden=false;undo.hidden=false;undo.disabled=!points.length
  hint.textContent=(points.length+1)+'/6　点选'+(points.length%2?'模型':'图证')+'上的'+['基准 A','基准 B','独立检查点 C'][points.length>>1]
  dialog.querySelectorAll('.mark39').forEach(n=>n.remove())
  points.forEach((p,i)=>{if(i%2===points.length%2)marker(p,'AB'[i>>1])})
  paint()
 }
 align.onclick=()=>{
  if(points||preview){reset();return}
  reset();points=[];align.textContent='取消选点';dialog.classList.add('picking39');ask()
 }
 undo.onclick=()=>{if(points){points.pop();ask()}}
 function pick(px,py){
  const w=dialog.clientWidth,h=dialog.clientHeight
  if(!(points.length%2)){
   const k=Math.min(w/pic.naturalWidth,h/pic.naturalHeight)
   if(Math.abs(px-w/2)>pic.naturalWidth*k/2||Math.abs(py-h/2)>pic.naturalHeight*k/2){
    hint.textContent='请点在图证范围内，避开留白';return
   }
  }
  if(points.length>=2){
   const [ax,ay]=points[points.length%2]
   const dist=Math.hypot(px-ax,py-ay)
   if(points.length<4&&dist<24){hint.textContent='基准太近，请在当前画面另选 B';return}
   if(points.length===3){
    const ratio=dist/Math.hypot(points[2][0]-points[0][0],points[2][1]-points[0][1])
    if(ratio<.5||ratio>4){hint.textContent='比例超出范围，请退一步或改选模型 B';return}
   }
   if(points.length>=4){
    const [bx,by]=points[2+points.length%2]
    if(Math.min(dist,Math.hypot(px-bx,py-by))<12){hint.textContent='请另选远离 A、B 的独立点 C';return}
   }
  }
  points.push([px,py])
  if(points.length<6){ask();return}
  let fit
  try{fit=similarity39(points)}catch(e){points.pop();ask();hint.textContent=e.message;return}
  const [cx,cy]=fit.project([w/2,h/2])
  x=cx-w/2;y=cy-h/2;z=fit.scale;angle=fit.angle
  preview=fit;bar.value='50'
  dialog.querySelectorAll('.mark39').forEach(n=>n.remove())
  const check=fit.project(points[4])
  if(check[0]>=12&&check[0]<=w-12&&check[1]>=12&&check[1]<=h-12)marker(check,'图')
  marker(points[5],'模')
  points=null;undo.hidden=true;align.textContent='清除对齐'
  dialog.classList.remove('picking39')
  hint.textContent='二维试叠 · 检查点偏差 '+fit.error.toFixed(1)+' px · 不可量尺'
  paint()
 }
 function resized(){if(points||preview)reset();else paint()}
 function paint(){
  el('footer small').textContent=preview?'已锁定 · 清除后可微调':'拖动图证或用方向键微调'
  const pos=bar.value+'%'
  if(!preview)x=clamp(x,-dialog.clientWidth*z/2,dialog.clientWidth*z/2)
  if(!preview)y=clamp(y,-dialog.clientHeight*z/2,dialog.clientHeight*z/2)
  sheet.style.clipPath=split?'inset(0 '+(100-bar.value)+'% 0 0)':'none'
  line.style.left=pos;line.hidden=!split
  paper.style.transform='translate('+x+'px,'+y+'px) scale('+z+') rotate('+angle+'rad)'
  sheet.style.background=split?'#1b322f':'transparent'
  sheet.style.opacity=split?'1':String(bar.value/100)
  el('output').textContent=Math.round(z*100)+'%'
  el('[data-less]').disabled=!!preview||z<=0.5;el('[data-more]').disabled=!!preview||z>=4
  el('label span').textContent=split?'分界':'图证'
  bar.setAttribute('aria-label',split?'左右分界':'图证不透明度')
  bar.setAttribute('aria-valuetext',pos)
  wipe.setAttribute('aria-pressed',String(split));mix.setAttribute('aria-pressed',String(!split))
 }
 function stop(){
  if(!dialog.isConnected)return
  window.removeEventListener('resize',resized)
  if(dialog.open)dialog.close()
  parent.insertBefore(pic,after)
  dialog.remove()
 }
 el('[data-done]').onclick=stop
 dialog.oncancel=e=>{e.preventDefault();stop()}
 dialog.onclose=stop
 wipe.onclick=()=>{split=true;paint()}
 mix.onclick=()=>{split=false;paint()}
 bar.oninput=paint
 el('[data-reset]').onclick=reset
 function zoom(f){z=clamp(z*f,.5,4);paint()}
 el('[data-less]').onclick=()=>zoom(.8)
 el('[data-more]').onclick=()=>zoom(1.25)
 dialog.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target!==dialog)return
  if(points){e.preventDefault();pick(e.clientX,e.clientY);return}
  if(preview&&(!split||Math.abs(e.clientX-line.getBoundingClientRect().left)>=20))return
  e.preventDefault();dialog.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y,divider:split&&Math.abs(e.clientX-line.getBoundingClientRect().left)<20}
 }
 dialog.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(drag.divider)bar.value=String(Math.round(100*e.clientX/dialog.clientWidth))
  else{x=e.clientX-drag.x;y=e.clientY-drag.y}
  paint()
 }
 dialog.onlostpointercapture=dialog.onpointercancel=dialog.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null}
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();stop();return}
  if(points||preview||e.target===bar||e.altKey||e.metaKey||e.ctrlKey)return
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(delta){e.preventDefault();const step=e.shiftKey?20:3;x+=delta[0]*step;y+=delta[1]*step;paint()}
 }
 document.body.append(dialog)
 paper.append(pic)
 dialog.showModal()
 window.addEventListener('resize',resized)
 paint()
 return stop
}
