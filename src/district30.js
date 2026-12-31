import {stoneSurface35} from './patina35.js'
import {seal34} from './budget34.js'
import {freeBranch} from './budget.js'
import {zone31,extra31,install31} from './island31.js'
import * as T from 'three'
import {bridges30,bridgeRecords30} from './bridges30.js'
import {rooms30,roomRecords30} from './rooms30.js'
import {walls30,wallRecords30} from './walls30.js'
import {plants30,plantRecords30} from './plants30.js'
import {keyHall,world} from './imperialPlan.js'
const h=keyHall('feng')
export const records30=[...roomRecords30,...bridgeRecords30,...wallRecords30,...plantRecords30,...extra31]
export const get30=id=>records30.find(r=>r.id===id)
export const pillars30=bridgeRecords30.filter((r,i,a)=>i===0||a[i-1].url!==r.url)
export function area30(scene,options){
 let g,trees,wings
 // Daylight is attached only to the active inner bay. Use the authored
 // meshes of its furnishings to compute contact, never an extra display base.
 const parts=new Map(records30.filter(r=>r.inside).map(r=>[r.id,r.inside]))
 function room32(e){
  if(!g)return null
  const items=[];let root
  g.traverseVisible(m=>{
   if(!m.isMesh)return
   const id=m.userData.id30
   if(id===e.id)root=m.parent
   else if(parts.get(id)===e.id)items.push(m)
  })
  if(!root)return null
  const span=e.w/e.n
  return {root,items,frame:{...e.frame,key:e.id,width:e.w,deep:e.d,column:e.h,platform:e.base,opening:span*.47,b:[span],wing32:true,through:e.through!==false}}
 }
 function update(p,air,plants){
  const visible=zone31(p)
  scene.userData.nearCourt35=visible&&!air&&p.y<10
  if(!visible&&!g)return false
  // Leave the activation rectangle before disposal. A small apron prevents
  // back-and-forth allocations when crossing the boundary on foot.
  if(!visible&&options.lite&&g&&(Math.abs(p.x-h.pos[0])>285||Math.abs(p.z-h.pos[1])>270)){
   scene.remove(g);freeBranch(g);g=trees=wings=null
   return true
  }
  let fresh=false
  if(!g){
   g=new T.Group();scene.add(g);g.name='九州清晏 · 分期对读';fresh=true
   bridges30(g,options);walls30(g,options);rooms30(g,options);trees=plants30(g,options);wings=install31(g,options);stoneSurface35(g,options)
   const shrubs=[]
   g.traverse(o=>{if(o.userData.eastVegetation)shrubs.push(o)})
   for(const shrub of shrubs)trees.add(shrub)
  }
  const changed=g.visible!==visible||trees.visible!==plants
  g.visible=visible;trees.visible=plants
  const built=visible&&wings(p)
  if(options.lite&&(built||fresh)){
   let n=0
   g.traverse(m=>{if(m.isMesh&&m.userData.id30)n+=seal34(m.geometry)})
   g.userData.saved34=(g.userData.saved34||0)+n
  }
  return built||fresh||changed
 }
 update.room32=room32
 return update
}
export function islandView30(aspect){
 const dist=Math.max(150,223/Math.max(aspect,.28)+20),angle=1.15
 const [x,z]=world(h,-3,dist*Math.cos(angle)+14)
 return {x,z,y:dist*Math.sin(angle),pitch:-angle,heading:h.rad,fov:60,mode:'island',key:'feng'}
}
export function partView30(id,aspect){
 const r=get30(id),[x,y,z]=r.eye,[a,b,c]=r.aim
 return {x,y,z,key:r.hall||'feng',part:id,mode:'part',pitch:Math.atan2(b-y,Math.hypot(a-x,c-z)),heading:Math.atan2(a-x,z-c),fov:aspect<.85?77:59}
}
