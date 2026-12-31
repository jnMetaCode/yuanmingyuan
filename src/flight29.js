import * as T from 'three'
import {mXY} from './imperialPlan.js'
import {gardenLabels} from './locator39.js'
const districts=[
 ['三园全貌',1564,1180,1580,1170],['圆明园',1070,1000,1000,960],
 ['长春园',2516,690,575,617],['绮春园',2028,1700,680,570],
 ['九州',941,1380,237,200],['西洋楼',2370,317,216,143],
 ['十三景方位',1616,916,985,815]
]
export function flights29({cam,scene,jump,backToIsland,show,changeView,toggle}) {
 const $=id=>document.getElementById(id)
 const sky=scene.background,ink=new T.Color(0x243f3a)
 const names=$('names29'),controls=$('study29'),sw=$('toggle29'),strip=$('districts29')
 function explain(){
  show('<h1>三园全图</h1><span class="tag">推测生成 · 高度和屋式待核</span><p>棕色轮廓来自历史桥梁研究图的描绘。668 块图斑中，9 块与已建模型绑定，2 块避让西洋楼。其余 657 块可以开关推测体量。一块图斑可能对应多座建筑。</p><h2>怎样核对</h2><p>点浅色屋面查图斑编号、最近的景名线索和待查资料。靠近时模型会让出通行空间，不据此模拟室内。点有名称的景点可进入细看。</p><p>拖动移图，滚轮缩放。按 Q 降低、E 升高，或点下方落地。地势和树木为示意，底图归属、分期和精确定位仍待校核。</p><a class="chip" target="_blank" rel="noopener" href="https://www.yuanmingyuanpark.cn/xs/yjbg/202007/t20200729_4416663.html">园方 · 历史桥梁形制研究 ↗</a>')
 }
 $('what29').onclick=explain;sw.onclick=toggle
 const all=districts.map(([name],index)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>changeView(index)
  strip.append(b);return b
 })
 const labels=gardenLabels(names,cam,t=>t.key==='feng'?backToIsland():jump(t))
 function frame(i=0){
  const [,u,v,w,h]=districts[i]||districts[0]
  const [x,z]=mXY([u,v]),pitch=i===6?-1.52:i>=4?-1.03:-1.34
  const y=Math.min(5000,Math.max(w/cam.aspect,h)*(i===6?1.44:cam.aspect<.9?1.04:i===0?1.365:1.49))
  return {x,z:z+y/Math.tan(-pitch),heading:0,pitch,fov:78,y,mode:'overview',index:i}
 }
 function ui(p,air,enabled){
  const hi=air&&p.mode==='overview'
  scene.background=hi||p.zone39==='周边景点'?ink:sky;scene.userData.plan29=hi
  controls.hidden=!enabled&&!hi
  names.hidden=strip.hidden=$('scale29').hidden=!hi
  if(controls.hidden)return
  sw.setAttribute('aria-pressed',String(enabled))
  sw.textContent=enabled?'隐藏推测':'显示推测'
  $('what29').textContent=enabled?'推测生成 · 屋高屋式待核 ⓘ':'屋面底图 · 待核 ⓘ'
  if(!hi)return
  for(const [i,b] of all.entries())b.setAttribute('aria-pressed',String(p.index===i))
  if(all[p.index]&&strip.dataset.last!==String(p.index)){
   const b=all[p.index]
   strip.scrollLeft+=b.getBoundingClientRect().left-strip.getBoundingClientRect().left+(b.offsetWidth-strip.clientWidth)/2
  }
  strip.dataset.last=p.index
  const ceiling=controls.getBoundingClientRect().bottom+6
  const floor=Math.min(...['stack','caption'].map(id=>$(id).getBoundingClientRect().top||innerHeight))-6
  labels(ceiling,floor)
 }
 return {ui,frame,explain}
}
