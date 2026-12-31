import * as T from 'three'
import {stops} from './places25.js'
import {entries} from './archive.js'
import {pixel,mXY} from './imperialPlan.js'
import {rings} from './folioData.js'
import {water} from './parkLand.js'

// Model centres and atlas references are separate layers. The three halls
// along the island axis share a single destination in the garden overview.
const sites=stops.filter(t=>!['yuan','jiu'].includes(t.key))
export function neighborhood39(aspect){
 const [x,z]=sites.find(t=>t.key==='feng').pos,pitch=-1.28
 const y=Math.max(570,410/aspect)
 return {key:'feng',mode:'island',zone39:'周边景点',heading:0,pitch,fov:65,x:x-17,z:z-80+y/Math.tan(-pitch),y}
}
export function islandLocator(el,pins,jump,fromMap,locate){
 el.onclick=locate
 const ctx=el.querySelector('canvas').getContext('2d')
 ctx.scale(.13,.13)
 for(const [areas,color] of [[rings,'#889c72'],[water,'#264c50']]){
  ctx.beginPath()
  for(const ring of areas){
   ring.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
   ctx.closePath()
  }
  ctx.fillStyle=color;ctx.fill('evenodd')
 }
 const nearby=[]
 function add(label,[x,z],open,ref=false){
  const b=document.createElement('button')
  b.className=ref?'atlas39':'site39';b.textContent=label;b.onclick=open
  b.title=ref?'图档邻近位置 · 未核实具体位置':'进入'+label+' · 模型位置待核'
  pins.append(b);nearby.push({label,el:b,point:[x,ref?1:6,z],ref})
 }
 for(const t of sites){
  const here=t.key==='feng',[x,y]=pixel(...t.pos)
  ctx.beginPath();ctx.arc(x,y,here?76:40,0,Math.PI*2)
  ctx.fillStyle=here?'#b43e21':'#ffe4a3';ctx.fill()
  ctx.strokeStyle=here?'#fff8d3':'#392e20';ctx.lineWidth=here?24:12;ctx.stroke()
  if(!here)add(t.site,t.pos,()=>jump(t))
 }
 for(const e of entries.filter(e=>e.garden===0&&!e.bridge&&e.point&&!stops.some(t=>t.archive===e)&&Math.hypot(e.point[0]-940,e.point[1]-1360)<440)){
  add(e.name+' · 图位',mXY(e.point),()=>fromMap(e),true)
 }
 return nearby
}

// Keep leaders attached to their projected anchors, even in a dense cluster.
export function gardenLabels(names,cam,open){
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg')
 svg.setAttribute('aria-hidden','true');names.append(svg)
 const pins=sites.map(t=>{
  const line=document.createElementNS(ns,'line'),dot=document.createElementNS(ns,'circle')
  const b=document.createElement('button')
  b.textContent=t.site;b.onclick=()=>open(t);b.dataset.landmark39=t.key
  dot.setAttribute('r',3.3);svg.append(line,dot);names.append(b)
  return {b,line,dot,pos:new T.Vector3(t.pos[0],1,t.pos[1])}
 })
 const v=new T.Vector3()
 let previous
 return function draw(top,bottom){
  const W=innerWidth,H=innerHeight,shown=[]
  const state=[top,bottom,W,H,...cam.matrixWorld.elements,...cam.projectionMatrix.elements]
  if(previous&&state.every((n,i)=>n===previous[i]))return
  previous=state
  for(const p of pins){
   v.copy(p.pos).project(cam)
   p.x=W*(v.x+1)/2;p.y=H*(1-v.y)/2
   p.b.hidden=true;p.dot.style.display=p.line.style.display='none'
   if(Math.abs(v.z)<=1&&Math.abs(v.x)<1&&Math.abs(v.y)<1)shown.push(p)
  }
  function place(p,x,y){
   const {b,dot,line}=p
   b.hidden=false;b.style.left=x+'px';b.style.top=y+'px'
   dot.style.display=line.style.display=''
   dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y)
   line.setAttribute('x1',p.x);line.setAttribute('y1',p.y)
   line.setAttribute('x2',x);line.setAttribute('y2',y)
  }
  const used=[],small=W<620,compact=small&&H<=680,step=compact?29:36
  for(const p of shown.sort((a,b)=>a.y-b.y)){
   const half=p.b.textContent.length*(small?6:7)+(small?10:13)
   let best=Infinity,X,Y
   for(let j=-9;j<=9;j++)for(let i=-6;i<=6;i++){
    const x=Math.max(half+6,Math.min(W-half-6,p.x+i*(small?37:44)))
    const y=Math.max(top+16,Math.min(bottom-16,p.y-26+j*step))
    let cost=Math.hypot(x-p.x,y-p.y+7)
    if(cost>=best||used.some(q=>Math.abs(q.x-x)<q.half+half+4&&Math.abs(q.y-y)<step-1))continue
    if(shown.some(q=>Math.abs(q.x-x)<half+4&&Math.abs(q.y-y)<(compact?16:20)))continue
    // Penalise a leader through another pin (the western palace cluster).
    for(const q of shown)if(q!==p){
     const dx=x-p.x,dy=y-p.y
     const t=((q.x-p.x)*dx+(q.y-p.y)*dy)/(dx*dx+dy*dy||1)
     if(t>0&&t<1&&Math.hypot(p.x+t*dx-q.x,p.y+t*dy-q.y)<5)cost+=100
    }
    if(cost>=best)continue
    best=cost;X=x;Y=y
   }
   if(X!==undefined){place(p,X,Y);used.push({x:X,y:Y,half})}
  }
 }
}
