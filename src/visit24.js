// Public viewer. No art pack, photo inputs, book pages or hall assets.
import * as T from 'three'
import {buildMarker23,metrics24} from './mesh24.js'
import {records23,names23,sources23} from './objects23.js'
import {makeSoft} from './soft.js'

const $=id=>document.getElementById(id),frame=$('frame'),strip=$('strip'),items=records23.filter(r=>r.style!=='book')
const buttons=[...document.querySelectorAll('nav button')],scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.015,200)
let renderer,soft,canvas,obj,active,mode='all',yaw,pitch,zoom,dist,request
const stage=new T.Group(),light=new T.DirectionalLight(0xffefcc,2.22),rim=new T.DirectionalLight(0xffe2aa,1.6)
light.position.set(-2,4,3);rim.position.set(3,2,-2)
scene.add(stage,new T.HemisphereLight(0xfffbec,0xf5dbbf,1.42),light,rim)
function fallback(){
 renderer?.dispose();renderer=null
 canvas=document.createElement('canvas');frame.replaceChildren(canvas)
 soft=makeSoft(canvas,scene,cam,null,()=>[],true)
 frame.dataset.engine='cpu'
 if(active)resize()
}
function init(){
 canvas=document.createElement('canvas');frame.replaceChildren(canvas)
 try{
   const gl=new URLSearchParams(location.search).has('soft')?null:canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
   if(!gl)return fallback()
   renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true})
   frame.dataset.engine='webgl'
 }catch{fallback()}
}
function render(moving=false){
 if(!obj)return
 cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist)
 cam.lookAt(0,0,0);cam.zoom=zoom;cam.updateProjectionMatrix()
 if(renderer)renderer.render(scene,cam)
 else soft(moving)
}
const clamp=(x,m,M)=>Math.max(m,Math.min(M,x))
function resize(){
 const w=frame.clientWidth,h=frame.clientHeight;if(!w||!h||!obj)return
 if(renderer){
   renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1,1650/Math.max(w,h)))
   renderer.setSize(w,h,false)
 }
 cam.aspect=w/h
 const {x,y,z}=new T.Box3().setFromObject(stage).getSize(new T.Vector3())
 dist=Math.max((x+z*.22)/cam.aspect,y+z*.30)/(.59*.747)+z*.5
 render()
}
function reset(){
 const wall=['board','couplet','fu'].includes(active.style)||['ZD10','ZD11','ZD12','JZ02'].includes(active.id)
 yaw=wall?-.116:active.id==='ZD03'?.108:active.id==='ZD08'?.205:.276
 pitch=wall?.053:active.id==='ZD03'?.072:active.id==='JZ05'?.39:active.id==='ZD08'?.206:.262
 zoom=1;resize()
}
function dispose(){
 if(!obj)return
 stage.remove(obj.group)
 const materials=new Set()
 for(const m of obj.cards){m.geometry.dispose();materials.add(m.material)}
 for(const m of materials){m.map?.dispose();m.dispose()}
 soft?.forgetHidden()
}
function subset(){return mode==='all'?items:items.filter(r=>r.hall===mode)}
function catalog(){
 for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.hall===mode)
 strip.replaceChildren()
 for(const r of subset()){
   const a=document.createElement('a'),img=document.createElement('img')
   img.src='./'+r.id+'.jpg?v=29';img.alt='';a.href='#'+r.id;a.dataset.id=r.id
   a.append(img,document.createTextNode(r.name))
   a.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();go(r);document.querySelector('header').scrollIntoView()}
   strip.append(a)
 }
 mark()
}
function mark(){
 for(const a of strip.children){
   const yes=a.dataset.id===active.id;a.setAttribute('aria-current',yes)
   if(yes)strip.scrollLeft=a.offsetLeft-strip.clientWidth/2+a.offsetWidth/2
 }
}
function show(){
 const r=items.find(v=>v.id===location.hash.slice(1))||items[0]
 dispose();active=r;obj=buildMarker23(r)
 obj.group.position.set(0,0,0);obj.group.rotation.set(0,0,0)
 if(r.id==='ZD08'){
   // Furnish24 places a matched copy on the far side of the throne. Keep
   // the pair on the visitor's right only, centred on its actual mesh.
   // The duplicate shares its geometry and material with this set.
   for(const mesh of obj.cards)if(mesh.position.x<0)obj.group.remove(mesh)
   obj.cards=obj.cards.filter(mesh=>mesh.parent===obj.group)
   obj.box.setFromObject(obj.group,true)
   obj.faces=obj.cards.reduce((n,m)=>n+m.geometry.index.count/3,0)
   obj.size=obj.box.getSize(new T.Vector3()).toArray().map(n=>n.toFixed(3)).join(' × ')
 }
 obj.group.position.copy(obj.box.getCenter(new T.Vector3())).multiplyScalar(-1)
 stage.rotation.y=['ZD05','ZD10','JZ02'].includes(r.id)?Math.PI/2:['ZD06','ZD07','ZD11','ZD12'].includes(r.id)?-Math.PI/2:0
 stage.add(obj.group);stage.updateMatrixWorld(true);reset()
 const [ref,url]=sources23[r.source]
 $('title').textContent=r.name;$('now').textContent=String(items.indexOf(r)+1).padStart(2,'0')
 $('code').textContent=r.id;$('place').textContent=names23[r.hall]
 $('period').textContent=r.type+'　·　'+r.time
 $('basis').textContent=r.basis;$('need').textContent=r.need
 $('why').textContent=r.id==='ZD11'?'仅展示装裱与题名。未使用存疑的同题画作。':r.id==='ZD12'?'按每尺 0.32 米试算框高 4.48 米。宽度待查，原画留白。':r.why
 $('source').href=url;$('source').title=ref;$('credit').textContent=ref+'。本厅按件试陈，字形为现代排印，未作历史复原验收。'
 $('join').href='../feedback/index.html#'+r.id
 $('enterHall').href='../park/index.html?to='+r.hall+'&piece='+r.id
 $('enterHall').title=names23[r.hall]+' · '+r.name
 $('measurement').innerHTML=metrics24(obj)
 const single=r.id==='ZD08'
 $('placement').textContent=single?'本页仅看面向宝座时右手一组，数据只计这一组。回殿内可对看两侧。':''
 $('placement').hidden=!single
 $('comparison').replaceChildren()
 function compareLink(label,href){
   const link=document.createElement('a')
   link.href=href;link.target='_blank';link.rel='noopener noreferrer';link.textContent=label+' ↗'
   $('comparison').append(link)
 }
 if(['ZD07','ZD08','ZD09'].includes(r.id))compareLink('形制类比 · 五足圆几图录（非原物）','https://www.dpm.org.cn/Uploads/File/pdf/3f/d9/f3/3fd9f3dbd42ce4584be85ea202d7ef4f.pdf#page=1')
 if(single)compareLink('英使团记述 · 卷二印页 128','https://upload.wikimedia.org/wikipedia/commons/0/0e/California_Digital_Library_%28IA_authenticaccount02stau%29.pdf#page=154')
 if(r.id==='ZD03')compareLink('羽色类比 · 物种说明（非鉴定）','https://forestry.sarawak.gov.my/web/subpage/webpage_view/841')
 $('comparison').hidden=!$('comparison').childElementCount
 $('check').open=false;document.querySelector('aside').scrollTop=0
 if(mode!=='all'&&r.hall!==mode){mode='all';catalog()}else mark()
 document.title=r.name+' · 圆明园殿内陈设'
 frame.dataset.id=r.id
}
function go(r){if(active===r)return reset();location.hash=r.id}
function next(step){const list=subset();go(list[(list.indexOf(active)+list.length+step)%list.length])}
for(const b of buttons)b.onclick=()=>{
 mode=b.dataset.hall;catalog();if(!subset().includes(active)){go(subset()[0]);document.querySelector('header').scrollIntoView()}
}
function compare(){
 $('check').open=true
 if(innerWidth<=800)$('place').scrollIntoView({block:'start'})
 else $('check').scrollIntoView({block:'nearest'})
}
function enlarge(k){zoom=clamp(zoom*k,.55,3.6);render()}
$('prev').onclick=()=>next(-1);$('next').onclick=()=>next(1);$('reset').onclick=reset
$('plus').onclick=()=>enlarge(1.25);$('minus').onclick=()=>enlarge(.8);$('compare').onclick=compare
window.addEventListener('hashchange',show)
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)
 if(e.key==='+')enlarge(1.25);if(e.key==='-')enlarge(.8);if(e.key==='0')reset()
})
const touches=new Map()
let drag=0,pressed
const span=()=>{const [a,b]=Array.from(touches.values());return a.distanceTo(b)}
frame.onpointerdown=e=>{
 frame.setPointerCapture(e.pointerId);touches.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))
 drag=touches.size>1?99:0;pressed=performance.now()
}
frame.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 const p=touches.get(e.pointerId),x=e.clientX-p.x,y=e.clientY-p.y
 const d=touches.size===2?span():0;p.set(e.clientX,e.clientY)
 drag+=Math.hypot(x,y)
 if(d>0)zoom=clamp(zoom*span()/d,.55,3.6)
 else{yaw-=x*.008;pitch=clamp(pitch+y*.008,-1.47,1.47)}
 if(!request)request=requestAnimationFrame(()=>{request=0;render(touches.size>0)})
}
frame.onpointerup=e=>{
 touches.delete(e.pointerId);render()
 if(drag<6&&performance.now()-pressed<700){
  const b=frame.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:(e.clientX-b.left)*2/b.width-1,y:1-(e.clientY-b.top)*2/b.height},cam)
  if(ray.intersectObjects(obj.cards,false).length)compare()
 }
}
frame.onpointercancel=()=>{touches.clear();render()}
frame.onwheel=e=>{if(e.ctrlKey)return;e.preventDefault();enlarge(Math.exp(-.0014*e.deltaY))}
init();show();catalog()
new ResizeObserver(resize).observe(frame)
