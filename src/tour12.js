import {tourLegs25 as legs} from './legs25.js'
import {mXY,pixel,keyHall,world,local} from './imperialPlan.js'
import {walk,garden,sailing,floorAt,viewFor} from './parkLand.js'
export const itinerary=legs.map(([key,points],i)=>{
 const path=points.map(mXY),start=legs[(i+legs.length-1)%legs.length][0],boat=['peng','han'].includes(key)
 const ends=[0]
 for(let j=1;j<path.length;j++)ends.push(ends[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]))
 return {key,start,path,boat,points,ends,length:ends.at(-1)}
})
export function pointOn(track,s){
 const {path,ends,length}=track
 if(s>=length)return path.at(-1)
 if(s<=0)return path[0]
 const j=ends.findIndex(v=>v>s)
 const t=(s-ends[j-1])/(ends[j]-ends[j-1])
 return [path[j-1][0]*(1-t)+path[j][0]*t,path[j-1][1]*(1-t)+path[j][1]*t]
}
export function stroll(p,trip,ds){
 const {track}=trip
 const limit=Math.min(trip.s+ds,track.length)
 while(trip.s<limit){
  const next=Math.min(limit,track.ends.find(v=>v>trip.s)??limit)
  const [x,z]=pointOn(track,next)
  walk(p,x-p.x,z-p.z,track.boat)
  if(Math.hypot(x-p.x,z-p.z)>.04)return false
  trip.s=next
 }
 return true
}
