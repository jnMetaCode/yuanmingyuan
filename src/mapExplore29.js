import {taskPage39} from './routes39.js'
// Same study plate as map25. Stops are walkable model destinations, entries
// are references in an atlas. Their centres intentionally are not equated.
import {ref29,roof29,locate29} from './atlasEvidence29.js'
import {entries} from './archive.js'
import {stops,baseURL,atId} from './places25.js'
import {rings,roofs} from './folioData.js'
import {water} from './parkLand.js'
import {spans} from './parkPoints.js'
import {itinerary} from './tour12.js'
import {pixel} from './imperialPlan.js'

export const gardens=['圆明园','长春园','绮春园']
const normal=s=>s.normalize('NFKC').toUpperCase().replace(/[\s·]/g,'').replace(/九洲/g,'九州').replace(/清宴/g,'清晏')
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const pool=entries.map(e=>{
 const models=stops.filter(t=>t.archive===e)
 return {e,models,names:[e.name,atId(e),gardens[e.garden],...e.aliases||[],...e.name==='九州清晏'?['慎德堂','基福堂','天地一家春','大雅斋','前码头','后码头','泉石自娱']:[],...models.map(t=>t.name)].map(normal)}
})
export function searchAtlas39(value){
 const q=normal(value)
 return pool.filter(row=>row.names.some(n=>n.includes(q)))
  .sort((a,b)=>Number(b.names.includes(q))-Number(a.names.includes(q)))
}
const pathFor=rows=>{
 const path=new Path2D()
 for(const row of rows){
  if(!row.length)continue
  path.moveTo(...row[0])
  for(let i=1;i<row.length;i++)path.lineTo(...row[i])
  path.closePath()
 }
 return path
}
const css=`
#atlas .atlasbody{flex-direction:column}
#atlas .plate29{position:relative;min-width:0}
#atlas #plan{touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none;max-height:none;width:100%;height:auto}
#atlas #plan:focus-visible{outline:3px solid #bd773f;outline-offset:2px}
#atlas #plan:active{cursor:grabbing}
#atlas .bar29{display:flex;align-items:center;gap:5px;position:relative;margin-bottom:9px;flex-wrap:wrap}
#atlas .bar29 input{flex:1;min-width:105px;width:0;border:1px solid #c5cec3;background:#fffef9;border-radius:10px;line-height:1.5;padding:7px 10px;font-size:16px}
#atlas .bar29 button,#atlas .choice29 a,#atlas .choice29 button{border-radius:9px;min-width:38px;min-height:38px;font-size:14px;padding:7px 10px;background:#e5eadf;color:#163e35;font-weight:550}
#atlas .bar29 [data-z]{font:600 22px/1.1 system-ui}
#atlas .bar29 button:hover,#atlas .choice29 button:hover,#atlas .bar29 button[aria-expanded=true]{background:#194a3f;color:#fffdeb}
#atlas .matches29{position:absolute;top:calc(100% + 4px);left:0;right:0;z-index:3;overflow:auto;max-height:min(300px,50dvh);background:#fffef9;border:1px solid #d0d4c8;border-radius:11px;box-shadow:0 8px 25px #12332627;padding:5px;overscroll-behavior:contain}
#atlas .matches29 small{display:block;padding:6px 9px;font-size:13px;color:#53685b}
#atlas .matches29 button{display:flex;width:100%;align-items:center;justify-content:space-between;text-align:left;background:none;font-size:15px;gap:8px;min-height:41px}
#atlas .matches29 button span{white-space:nowrap;font:13px system-ui;color:inherit}
#atlas .choice29{display:flex;align-items:center;flex-wrap:wrap;gap:5px 8px;padding:8px 0}
#atlas .choice29 b{font-size:16px}
#atlas .choice29 small{color:#576e62}
#atlas .choice29 button{background:var(--pine);color:white}
#atlas .note29{display:flex;justify-content:space-between;gap:10px;margin:6px 0;color:#496459;font-size:13px}
#atlas .note29 span{white-space:nowrap;font-weight:600}
@media(max-width:590px){#atlas .bar29{gap:4px}#atlas .bar29 button{min-width:32px;padding:6px}#atlas .bar29 input{padding:6px;min-width:100px}#atlas .matches29 button span{font-size:12px}#atlas .choice29{gap:4px}#atlas .choice29 b{font-size:15px}}
`
export function plan29({local30,canvas,goPoint,jump,by,map25,getPose,close,flyRoof,fromMap}){
 const owner=canvas.parentElement,style=document.createElement('style')
 style.textContent=css;document.head.append(style)
 owner.classList.add('plate29')
 const bar=document.createElement('div'),choice=document.createElement('div'),note=document.createElement('div')
 bar.className='bar29';choice.className='choice29';note.className='note29'
 bar.innerHTML='<input type="search" aria-label="搜索三园地名、桥号或编号" placeholder="搜地名、桥号或图斑编号" autocomplete="off" aria-controls="hits29"><button id="browse29" aria-controls="hits29" aria-expanded="false">名录</button><button data-z="-" aria-label="缩小地图">−</button><button data-z="+" aria-label="放大地图">＋</button><button id="fit29">全图</button><div class="matches29" id="hits29" hidden></div>'
 note.innerHTML='<div>拖动平移，滚轮或双指缩放。点棕色轮廓查图斑。</div><span></span>'
 canvas.before(bar,choice);canvas.after(note)
 canvas.tabIndex=0;canvas.setAttribute('aria-label','三园图。用方向键平移，加减键缩放，0 键复位，回车前往图心。')
 choice.hidden=true;choice.setAttribute('aria-live','polite')
 const field=bar.querySelector('input'),menu=bar.querySelector('#hits29'),browse=bar.querySelector('#browse29'),counter=note.querySelector('span')
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,ratio=W/3225,centre=[W/2,H/2]
 const pointers=new Map()
 let x=0,y=0,z=1,pose,focus=null,layers,hits=[],frame=0,tap=null,rows=[]
 function hide(){menu.hidden=true;browse.setAttribute('aria-expanded','false')}
 function paint(){
  frame=0
  hits=[]
  counter.textContent=(Math.round(z*10)/10)+'×　北 ↑'
  bar.querySelector('[data-z="-"]').disabled=z<=1
  bar.querySelector('[data-z="+"]').disabled=z>=12
  if(z===1){
   map25(canvas,pose)
   // Preserve the overview drawing and give the existing labels their own
   // clickable bounds, measured in the same plate coordinates as map25.
   const offsets={qin:[52,-2],lou:[54,-40],xing:[-203,3],shang:[-90,-60],main:[60,24],yuan:[-170,-24],peng:[35,12],han:[42,4],da:[50,-14],guan:[54,8],ying:[50,-69],hai:[-144,2],lake:[-88,18]}
   ctx.save();ctx.font='600 33px serif'
   for(const t of stops){
    const off=offsets[t.key]
    if(!off)continue
    const u=ratio*t.p[0],v=ratio*t.p[1],a=u+off[0]*ratio,b=v+off[1]*ratio
    hits.push({u,v,model:t,area:[a-3,b-11,a+ratio*ctx.measureText(t.site).width+3,b+11]})
   }
   ctx.restore();return
  }
  // Redraw the vectors rather than stretching the overview and its labels.
  if(!layers)layers=[pathFor(rings),pathFor(water),pathFor(roofs.flat())]
  const s=z*ratio,px=W/Math.max(260,canvas.clientWidth)
  const c=ctx
  c.save()
  c.fillStyle='#d8dcd2';c.fillRect(0,0,W,H)
  c.translate(x,y);c.scale(s,s)
  c.fillStyle='#ecedda';c.fill(layers[0]);c.lineWidth=Math.min(5,2*px/s);c.strokeStyle='#456f5a';c.stroke(layers[0])
  c.fillStyle='#84b8b2';c.fill(layers[1],'evenodd');c.lineWidth=Math.min(1,px/s);c.strokeStyle='#598e87';c.stroke(layers[1])
  c.fillStyle='#a58861';c.fill(layers[2])
  // Highlight only polygons containing the selected points. No nearest
  // building guess in empty space, no implied historic identification.
  for(const {shape,color} of focus?.marks||[]){
   c.fillStyle=color+'70';c.fill(shape)
   c.strokeStyle=color;c.lineWidth=1.8*px/s;c.stroke(shape)
  }
  c.strokeStyle='#a6885a'
  for(const [a,b,u,v,w] of spans){c.beginPath();c.lineWidth=w*1.9;c.moveTo(a,b);c.lineTo(u,v);c.stroke()}
  c.strokeStyle='#b44738';c.lineWidth=Math.min(2.8,2*px/s)
  for(const {points} of itinerary){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.stroke()}
  c.restore()
  // Reserve room for the camera arrow before placing any place names.
  const [eyeX,eyeZ]=pixel(pose.x,pose.z),eyeU=x+s*eyeX,eyeV=y+s*eyeZ
  const occupied=[[eyeU-px*14,eyeV-px*14,eyeU+px*14,eyeV+px*14]]
  c.save();c.textBaseline='middle';c.font='600 '+Math.round(14*px)+'px system-ui'
  function stamp(pt,name,color,row,model,selected=false){
   const u=x+pt[0]*s,v=y+pt[1]*s
   if(u<0||v<0||u>W||v>H)return
   const d=(selected?8:model?5.8:3.8)*px
   if(!selected&&!model&&occupied.some(([a,b,r,t])=>u>=a&&u<=r&&v>=b&&v<=t))return
   c.beginPath();c.arc(u,v,d,0,2*Math.PI);c.lineWidth=px*2;c.strokeStyle='#fff9e8';c.fillStyle=color;c.fill();c.stroke()
   const span=c.measureText(name).width,hh=11*px
   const item={u,v,row,model}
   hits.push(item)
   const slots=[[d+5*px,0],[-d-5*px-span,0],[-span/2,-hh-d-3*px],[-span/2,hh+d+3*px]]
   if(selected&&atlas){
    // Prefer labels outside the pair so the dashed comparison stays legible.
    if(pt[0]<(pos[0]+atlas[0])/2)slots.reverse()
    else if(pt[0]>(pos[0]+atlas[0])/2)slots.push(...slots.splice(1,1))
   }
   for(const [i,j] of slots){
    const a=u+i-3*px,b=v+j-hh,r=a+span+6*px,t=b+2*hh
    if(a<0||r>W||b<0||t>H||occupied.some(([l,top,end,btm])=>a<end&&r>l&&b<btm&&t>top))continue
    item.area=[a,b,r,t];occupied.push(item.area)
    c.lineWidth=4*px;c.strokeStyle='#fff9e8';c.fillStyle=selected?'#9e331d':model?'#153d36':'#604f38'
    c.strokeText(name,u+i,v+j);c.fillText(name,u+i,v+j);break
   }
   occupied.push([u-d-px,v-d-px,u+d+px,v+d+px])
  }
  const pos=focus&&(focus.model?.p||focus.row.e.point)
  const atlas=focus?.model&&focus.row.e.point
  if(atlas){
   // Distinguish the catalogue point from the playable stop. Never move
   // either point to make the labels fit, or interpret this as a path.
   const d=s*Math.hypot(pos[0]-atlas[0],pos[1]-atlas[1])
   if(d>16*px){
    c.save();c.strokeStyle='#fff9e8';c.lineWidth=4*px
    c.beginPath();c.moveTo(x+s*pos[0],y+s*pos[1]);c.lineTo(x+s*atlas[0],y+s*atlas[1]);c.stroke()
    c.setLineDash([3*px,4*px]);c.strokeStyle='#664425';c.lineWidth=2*px;c.stroke();c.restore()
    stamp(atlas,'图档点','#925116',focus.row,null,true)
   }
  }
  if(pos)stamp(pos,focus.model?.name||focus.row.e.name,atlas?'#165849':'#c43e20',focus.row,focus.model,true)
  for(const t of stops)if(focus?.model!==t)stamp(t.p,t.name,t.added?'#b34e2a':'#174b40',null,t)
  if(z>=2)for(const row of pool)if(row!==focus?.row&&!row.models.length&&row.e.point&&(!row.e.bridge||z>=4))
   stamp(row.e.point,row.e.name,'#846743',row)
  c.translate(eyeU,eyeV);c.rotate(pose.heading||0);c.scale(px,px)
  c.beginPath();c.moveTo(0,-13);c.lineTo(-7,8);c.lineTo(0,5);c.lineTo(7,8);c.closePath()
  c.fillStyle='#c6361f';c.fill();c.lineWidth=1.4;c.strokeStyle='#fff';c.stroke();c.restore()
 }
 function redraw(){
  x=clamp(x,W*(1-z),0);y=clamp(y,H*(1-z),0)
  if(!frame)frame=requestAnimationFrame(paint)
 }
 function scale(f,at=centre){
  const next=clamp(z*f,1,12)
  x=at[0]-(at[0]-x)*next/z;y=at[1]-(at[1]-y)*next/z;z=next
  redraw()
 }
 function select(row){
  hide();choice.replaceChildren();choice.hidden=false
  const {e,models}=row,q=normal(field.value)
  const model=models.find(t=>normal(t.name).includes(q))||models[0]
  if(field.value)field.value=e.name
  const text=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;choice.append(el);return el}
  text('b',e.name)
  if(e.bridge&&/^九[1-5]$/.test(e.code))text('button','看桥模型').onclick=()=>local30(Number(e.code[1]))
  if(e.name==='九州清晏'){
   text('button','俯瞰全岛').onclick=()=>local30(0)
   for(const [label,id] of [['慎德堂','JX01'],['天地一家春','JD01'],['前码头','JQ01'],['后码头','JQ04'],['基福堂','JX02'],['大雅斋','JD15'],['泉石自娱','JD03']])
    if(label.includes(q)||['JX01','JD01','JQ01','JQ04'].includes(id))text('button',label).onclick=()=>local30(id)
  }
  text('small',gardens[e.garden]+' · '+(model?'模型位置':e.point?'图位待核':'暂无图位'))
  for(const t of models)text('button',models.length===1?'去看模型':t.name).onclick=()=>jump(by(t.key))
  if(!models.length&&e.point)text('button','到附近').onclick=()=>goPoint(...e.point,e.name+' · 已到图位附近，建筑待核')
  const marks=[]
  if(model){
   const info=text('div','')
   info.style.cssText='flex-basis:100%;font-size:14px;line-height:1.6;color:#374c45'
   info.className='positions39'
   function mark(label,point,color){
    const code=locate29(...point)
    const key=document.createElement('strong')
    key.style.color=color
    key.textContent='● '+label+(code?' '+code:' · 轮廓外')+'　'
    info.append(key)
    if(code)marks.push({shape:pathFor([roof29(code).ring]),color})
   }
   mark('游览点',model.p,'#165849')
   if(e.point){
    mark('图档点',e.point,'#925116')
    const hint=model.key==='hai'?'游览点在西面水钟一带。':model.key==='lou'?'两点落在不同屋面内。':''
    info.append(hint+'编号仅指图上屋面，归属待核。虚线仅供对照，不能当作路线。')
   }else info.append('图档暂无对应点位，屋面归属待核。')
  }
  const link=text('a','查图档 ↗');link.href=baseURL+'/atlas/index.html#'+atId(e);link.target='_blank';link.rel='noopener noreferrer'
  const ref=ref29(e)
  if(ref){
   const cite=text('a',ref[0]+' ↗');cite.href=ref[1];cite.target='_blank';cite.rel='noopener noreferrer';cite.style.cssText='display:block;flex-basis:100%;white-space:normal;font-size:13px'
   const note=text('div',ref[2]+' '+ref[3]);note.style.cssText='font-size:14px;flex-basis:100%;color:#304a44;line-height:1.6'
  }else text('small','待补独立来源，暂不据此建模。')
  const take=text('a','参与核实');take.href=taskPage39+'#'+atId(e);take.target='_blank';take.rel='noopener'
  if(e.point)text('button',model?'从图档点俯看':'从上方看').onclick=()=>fromMap(e)
  focus={row,model,marks}
  const p=model?.p||e.point
  if(model&&e.point){
   const [a,b]=e.point,d=Math.hypot(p[0]-a,p[1]-b)
   z=clamp(3225*.22/Math.max(1,d),4,12)
   x=W/2-(p[0]+a)*z*ratio/2;y=H/2-(p[1]+b)*z*ratio/2
  }else if(p){z=Math.max(4,z);x=W/2-p[0]*z*ratio;y=H/2-p[1]*z*ratio}
  else{x=y=0;z=1}
  redraw()
  choice.querySelector('button,a')?.focus({preventScroll:true})
  choice.scrollIntoView({block:'nearest'})
 }
 function list(){
  const q=normal(field.value)
  rows=searchAtlas39(field.value)
  menu.replaceChildren();menu.hidden=false;browse.setAttribute('aria-expanded','true')
  const title=document.createElement('small');title.setAttribute('role','status')
  title.textContent=rows.length?rows.length+' 条图档 · '+rows.filter(v=>v.e.point).length+' 处有图位':'没有匹配项，试试园名或编号'
  menu.append(title)
  if(roof29(q)){
   title.textContent='图斑编号'
   const b=document.createElement('button');b.textContent=q+' · 查看图斑与推测依据';b.onclick=()=>{hide();flyRoof(q)}
   menu.append(b)
  }
  for(const row of rows){
   const {e,models}=row,b=document.createElement('button'),tag=document.createElement('span')
   b.textContent=e.name;tag.textContent=gardens[e.garden]+' · '+(models.length?'可游览':e.point?'图位':'仅图档')+' '+atId(e)
   b.append(tag);b.onclick=()=>select(row);menu.append(b)
  }
  menu.scrollTop=0
 }
 field.oninput=list
 field.onfocus=list
 field.onclick=()=>{if(menu.hidden)list()}
 browse.onclick=()=>menu.hidden?list():hide()
 bar.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();e.preventDefault();hide();return}
  if(e.key==='Enter'&&e.target===field){e.preventDefault();if(roof29(normal(field.value))){hide();flyRoof(normal(field.value))}else if(rows.length)select(rows[0]);return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   if(menu.hidden)list()
   const buttons=Array.from(menu.querySelectorAll('button'))
   buttons[clamp(buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1),0,buttons.length-1)]?.focus()
  }
 }
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!bar.contains(e.target))hide()})
 bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))hide()})
 for(const b of bar.querySelectorAll('[data-z]'))b.onclick=()=>{hide();scale(b.dataset.z==='+'?1.65:1/1.65)}
 bar.querySelector('#fit29').onclick=()=>reset()
 function xy(e){
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
 }
 function visit(point){
  const [u,v]=point,r=11*W/canvas.clientWidth
  const a=(u-x)/(ratio*z),b=(v-y)/(ratio*z)
  const hit=hits.find(h=>h.area&&u>=h.area[0]&&v>=h.area[1]&&u<=h.area[2]&&v<=h.area[3])||hits.map(h=>({...h,d:Math.hypot(h.u-u,h.v-v)})).sort((i,j)=>i.d-j.d).find(h=>h.d<r)
  if(hit?.model)return jump(by(hit.model.key))
  if(hit?.row)return select(hit.row)
  const label=locate29(a,b)
  if(label)return flyRoof(label)
  const distances=stops.map(t=>[t,Math.hypot(t.p[0]-a,t.p[1]-b)]).sort((i,j)=>i[1]-j[1])
  if(distances[0][1]<Math.max(5,Math.min(42,Math.max(23,r/ratio)/z)))return jump(distances[0][0])
  goPoint(a,b)
 }
 canvas.addEventListener('wheel',e=>{
  if(e.metaKey)return
  e.preventDefault();hide();scale(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1)*.002,-.55,.55)),xy(e))
 },{passive:false})
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,xy(e))
  tap=pointers.size===1?[e.clientX,e.clientY]:null
 }
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId)
  if(!old)return
  const p=xy(e)
  if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<=5)return
  tap=null
  if(pointers.size===2){
   const q=Array.from(pointers.values()).find(t=>t!==old)
   const d=v=>Math.max(2,Math.hypot(v[0]-q[0],v[1]-q[1]))
   scale(d(p)/d(old),q)
  }else if(pointers.size===1){x+=p[0]-old[0];y+=p[1]-old[1];redraw()}
  pointers.set(e.pointerId,p)
 }
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId))return
  const one=tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<=5
  tap=null
  if(one)visit(xy(e))
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointers.delete(e.pointerId))tap=null}
 canvas.onkeydown=e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowRight:[-1,0],ArrowLeft:[1,0]}[e.key]
  if(d){if(z===1)scale(2);x+=d[0]*W*.15;y+=d[1]*H*.15;redraw()}
  else if(['+','=','-'].includes(e.key))scale(e.key==='-'?1/1.5:1.5)
  else if(e.key==='0')reset()
  else if(e.key==='Enter')visit(centre)
  else return
  e.preventDefault()
 }
 function reset(){
  if(frame)cancelAnimationFrame(frame)
  field.value='';focus=tap=null;pointers.clear();choice.hidden=true;hide()
  z=1;x=y=0;pose=getPose?.()||pose
  if(pose)paint()
 }
 return {open(p){pose=p;reset()},reset,site(key){
  const row=pool.find(r=>r.models.some(t=>t.key===key))
  if(row){field.value=row.e.name;select(row)}
 },locate(row,query){
  field.value=query||row.e.name
  select(row)
 }}
}
