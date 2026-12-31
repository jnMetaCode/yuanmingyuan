import {sourceY29} from './sourceY29.js'
import {sourceC29} from './sourceC29.js'
import {sourceQ29} from './sourceQ29.js'
import {roofs} from './folioData.js'
import {mXY} from './imperialPlan.js'
import {entries} from './archive.js'
import * as T from 'three'

export const all29={...sourceY29,...sourceC29,...sourceQ29}
export const number29=(j,r)=>'YCQ'[j]+String(r+1).padStart(3,'0')
export const ref29=e=>e&&all29['AT'+String(e.id+1).padStart(3,'0')]
export function roof29(name) {
 const m=/^([YCQ])(\d{1,3})$/i.exec(name)
 if(!m)return
 const garden='YCQ'.indexOf(m[1].toUpperCase()),roof=Number(m[2])-1,ring=roofs[garden][roof]
 if(ring)return {garden,roof,ring}
}
export function locate29(u,v) {
 for(let j=0;j<3;j++)for(let r=0;r<roofs[j].length;r++){
  const A=roofs[j][r]
  let inRing=false
  for(let i=0,b=A.length-1;i<A.length;b=i++){
   const [x,y]=A[i],[s,t]=A[b]
   if((y>v)!==(t>v)&&u<x+(v-y)*(s-x)/(t-y))inRing=!inRing
  }
  if(inRing)return number29(j,r)
 }
}
export function center29(ring){
 const P=ring.map(([u,v])=>new T.Vector2(u,v))
 const q=new T.Box2().setFromPoints(P),range=q.getSize(new T.Vector2()).length()
 let best=q.getCenter(new T.Vector2()),max=0
 for(const tri of T.ShapeUtils.triangulateShape(P,[])){
  const pts=tri.map(i=>P[i]),area=Math.abs(T.ShapeUtils.area(pts))
  if(area>max){max=area;best=pts[0].clone().add(pts[1]).add(pts[2]).multiplyScalar(1/3)}
 }
 return {p:best.toArray(),range,world:mXY(best.toArray())}
}
export function relative29(garden,roof){
 const [u,v]=center29(roofs[garden][roof]).p
 const d=e=>Math.hypot(u-e.point[0],v-e.point[1])
 return entries.filter(e=>e.point&&!e.bridge&&e.garden===garden).sort((a,b)=>d(a)-d(b))[0]
}
