// Portal centre lines are readings of the three diagrams, not measured door widths.
// 4.25 px is a navigation tolerance, not the width of an actual road.
import {W,mXY,metre,pixel} from './imperialPlan.js'
import {westFloor25} from './west25.js'
export const portals=[
 [1975,269,2004,266,'蕊珠门',0,1],
 [2017,696,2066,691,'明春门',0,1],
 [2053,1038,2105,1033,'绿油门',0,1],
 [1978,1141,1982,1187,'秀清村门',0,2]
]
export function crossing(u,v){
 if(u<1969||u>2111)return null
 for(const p of portals){
  const [x,y,a,b]=p,l=a-x,m=b-y,k=((u-x)*l+(v-y)*m)/(l*l+m*m)
  if(k>=0&&k<=1&&Math.hypot(u-x-l*k,v-y-m*k)<4.25)return p
 }
 return null
}
const frame=(name,u,v)=>({name,p:[u,v],pos:mXY([u,v]),rad:-6.34*Math.PI/180})
export const gardensWest=[frame('海晏堂',2265.7,325.4),frame('大水法',2458.15,282.97)]
export function toGarden(i,x,z){const a=gardensWest[i];return W(a.pos,a.rad,x,z)}
export function atWest(i,x,z){const a=gardensWest[i];return W([0,0],-a.rad,x-a.pos[0],z-a.pos[1])}
export const visitWest={
 '海晏堂':[0,-14.6,0,Math.PI/2,.16,59], '大水法':[1,0,24,0,.127,58],
 '观水法':[1,0,28,Math.PI,.147,66], '远瀛观':[1,0,-7.1,0,.33,80]
}
export function westLevel(x,z){
 for(let i=0;i<2;i++){
  if(Math.abs(x-gardensWest[i].pos[0])>62||Math.abs(z-gardensWest[i].pos[1])>65)continue
  const [u,v]=atWest(i,x,z)
  return westFloor25(i,u,v)
 }
 return 0
}
export function westPose(k){
 const [i,u,v,r,t,f]=visitWest[k],[x,z]=toGarden(i,u,v)
 return {x,z,y:Math.max(0,westLevel(x,z))+1.62,heading:r+gardensWest[i].rad,pitch:t,fov:f,key:k,mode:'front'}
}
