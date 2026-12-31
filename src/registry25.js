import {pairA} from './pairA.js'
import {pairB} from './pairB.js'
import {local,mXY} from './imperialPlan.js'
import {items,places,reviewOf} from './rubric.js'
export const ids={qin:'QZ',lou:'LY',xing:'XH',shang:'ST'}
export const additions=[...pairA,...pairB].map(a=>({...a,pos:mXY(a.p),rad:a.axis*Math.PI/180,base:[0,({qin:301,lou:279,xing:246,shang:238})[a.key]],code:ids[a.key]}))
export function ground25(x,z){
 for(const a of additions)if(Math.abs(a.pos[0]-x)<30&&Math.abs(a.pos[1]-z)<30){
   return a.floor(...local(a,x,z))
 }
 return 0
}
export const code25=(a,i)=>a.code+'-'+String(i+1).padStart(2,'0')
export const scores25=[...places.map(name=>({name,...reviewOf({name})})),...additions.map(a=>{
 const criteria=a.criteria.map(([points,note],i)=>({points,note,label:items[i][0]}))
 const score=criteria.reduce((v,t)=>v+t.points,0)
 return {name:a.name,score,criteria,passed:false}
})]
export const mark25=name=>scores25.find(a=>a.name===name)

