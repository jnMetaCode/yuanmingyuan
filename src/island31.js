import {westHalls31,westRecords31,west31,westBlock31} from './west31.js'
import {eastHalls31,eastRecords31,east31,eastBlock31} from './east31.js'
import {quay31,quayRecords31,quayBlock31,quayFloor31,onQuay31} from './quay31.js'
import {wing31,frame31,point31,uv31,zone31,deck31,wall31} from './wingKit31.js'
import {keyHall} from './imperialPlan.js'
export {onQuay31,zone31}
export const wings31=[...westHalls31,...eastHalls31].map(e=>({...e,frame:frame31(e)}))
export const replaced31=new Set(wings31.flatMap(e=>e.outline))
const originals=[...westRecords31,...eastRecords31,...quayRecords31]
const H=keyHall('feng'),inBounds=(x,z)=>Math.abs(x-H.pos[0])<141&&Math.abs(z-H.pos[1])<102
const near=(e,x,z,pad=2)=>Math.max(Math.abs(x-e.frame.pos[0]),Math.abs(z-e.frame.pos[1]))<Math.max(e.w,e.d)*.61+pad
export const wingBy31=id=>wings31.find(e=>e.id===id)
export function atWing31(x,z,pad=0){
 if(!inBounds(x,z))return
 return wings31.find(e=>{
  if(!near(e,x,z,pad+1))return false
  const [a,b]=uv31(e,x,z)
  return Math.abs(a)<e.w/2+pad&&Math.abs(b)<e.d/2+pad
 })
}
export function floor31(x,z){
 if(!inBounds(x,z))return 0
 const pier=quayFloor31(x,z)
 if(pier!==0)return pier
 for(const e of wings31)if(near(e,x,z)){const y=deck31(e,x,z);if(y>0)return y}
 return 0
}
export function block31(x,z){
 if(!inBounds(x,z))return false
 return quayBlock31(x,z)||westBlock31(x,z)||eastBlock31(x,z)||wings31.some(e=>near(e,x,z)&&wall31(e,x,z))
}
function details(e,r){
 const y=e.h+e.base,d=e.d/2,m=e.w/e.n
 const roofName=e.roof==='三卷'?'三卷棚':e.roof,join=e.open?'檐柱与梁枋':'檐柱与隔扇'
 return [{...r,id:e.id+'R',parent:e.id,category:'屋面',name:e.name+' · '+roofName+'屋面',
 eye:point31(e,0,y+Math.min(17.4,Math.max(7.9,e.w*.61,d*1.5)),d+1.32),aim:point31(e,0,y+1.18,-d*.08),
 fact:r.fact,guess:'推测生成 · '+(e.roof==='三卷'?'据研究搭接三卷。':'用'+roofName+'轮廓试排。')+'起翘、瓦作、脊高和接缝均为示意，不能从平面图读出。',need:'请核对这座建筑的剖面、举架及瓦样，注明图纸所属年代。'},
 {...r,id:e.id+'W',parent:e.id,category:'木构',name:e.name+' · '+join,
 eye:point31(e,0,e.base+1.66,d+1.27),aim:point31(e,m*.5,e.base+1.93,d),
 fact:r.fact,guess:'推测生成 · '+join+'按开间分布。朱漆、青绿梁枋、柱径与纹饰为示意，暂未取得逐件实测。',need:'核对此处柱网、装修做法及油饰记录，标明对应开间与方位。'}]
}
export const extra31=originals.flatMap(r=>{const e=wingBy31(r.id);return e?[r,...details(e,r)]:[r]})
export const route31=id=>id?.startsWith('JD')?'东路':id?.startsWith('JX')?'西路':id?.startsWith('JQ')?'湖岸':'中路'
export function indoor31(id){
 const e=wingBy31(id)
 if(!e)return
 const focus=extra31.find(r=>r.inside===id)
 if(focus)return {eye:focus.eye,aim:focus.aim}
 const z=Math.min(e.d*.31,e.d*.5-.59)
 return {eye:point31(e,0,e.base+1.62,z),aim:point31(e,-e.w*.25,e.base+1.56,-e.d*.35)}
}
export function install31(group,options){
 const entries=wings31.map(e=>{
  const far=wing31(e,false)
  group.add(far)
  return {e,far}
 })
 west31(group,options);east31(group,options);quay31(group,options)
 const cache=new Map(),budget=options.lite?1:options.low?2:4
 function evict(row){
  cache.delete(row);group.remove(row.close)
  row.close.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  row.close=null
 }
 function load(row){
  if(!row.close){row.close=wing31(row.e,true);group.add(row.close)}
  cache.delete(row);cache.set(row,true)
 }
 return p=>{
  let changed=false
  const target=extra31.find(r=>r.id===p.part)
  const id=target?.inside||target?.parent||target?.id
  const active=p.y<18||wingBy31(id)?entries.map(row=>{
   const e=row.e,[x,z]=uv31(e,p.x,p.z),a=Math.max(0,Math.abs(x)-e.w/2),b=Math.max(0,Math.abs(z)-e.d/2)
   return {row,d:e.id===id?-1:Math.hypot(a,b)}
  }).filter(v=>v.d<14).sort((a,b)=>a.d-b.d).slice(0,options.low?1:2).map(v=>v.row):[]
  // Free superseded detail meshes before allocating the next set.
  const slots=budget-active.filter(row=>!cache.has(row)).length
  for(const row of cache.keys())if(cache.size>slots&&!active.includes(row))evict(row)
  for(const row of active)load(row)
  for(const row of entries){
   const fine=active.includes(row)
   if(row.far.visible===fine)changed=true
   row.far.visible=!fine
   if(row.close)row.close.visible=fine
  }

  return changed
 }
}
